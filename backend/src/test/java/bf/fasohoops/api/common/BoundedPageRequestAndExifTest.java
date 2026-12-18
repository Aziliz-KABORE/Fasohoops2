package bf.fasohoops.api.common;

import bf.fasohoops.api.auth.AuthService;
import bf.fasohoops.api.common.media.ExifStripper;
import bf.fasohoops.api.common.pagination.BoundedPageRequest;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Pageable;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class BoundedPageRequestAndExifTest {

    @Test
    void capsPageSizeAndRejectsUnlistedSortFields() {
        Pageable capped = BoundedPageRequest.of(-1, 500, "grantedAt,asc", Map.of("grantedAt", "granted_at"), "granted_at");
        assertEquals(0, capped.getPageNumber());
        assertEquals(BoundedPageRequest.MAX_SIZE, capped.getPageSize());

        var ex = assertThrows(AuthService.AuthFailure.class,
                () -> BoundedPageRequest.of(0, 10, "password_hash,desc", Map.of("grantedAt", "granted_at"), "granted_at"));
        assertEquals(400, ex.status());
        assertEquals("INVALID_SORT_FIELD", ex.code());
    }

    @Test
    void stripsExifAndCommentMetadataFromJpegAndPng() {
        byte[] jpegWithExif = new ByteArrayOutputStream() {{
            write(0xFF); write(0xD8); // SOI
            write(0xFF); write(0xE1); // APP1 (EXIF)
            byte[] exifPayload = "Exif\0\0GPSLat12.37N".getBytes(StandardCharsets.US_ASCII);
            int len = exifPayload.length + 2;
            write((len >> 8) & 0xFF); write(len & 0xFF);
            write(exifPayload, 0, exifPayload.length);
            write(0xFF); write(0xDA); // SOS
            write(0x00); write(0x02);
            write(0xFF); write(0xD9); // EOI
        }}.toByteArray();

        byte[] cleanedJpeg = ExifStripper.stripMetadata(jpegWithExif);
        String asAscii = new String(cleanedJpeg, StandardCharsets.US_ASCII);
        assertFalse(asAscii.contains("Exif"));
        assertFalse(asAscii.contains("GPSLat"));
        assertEquals((byte) 0xFF, cleanedJpeg[0]);
        assertEquals((byte) 0xD8, cleanedJpeg[1]);

        byte[] pngWithExif = new ByteArrayOutputStream() {{
            write(new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A}, 0, 8);
            // eXIf chunk
            write(new byte[]{0, 0, 0, 4}, 0, 4);
            write("eXIf".getBytes(StandardCharsets.US_ASCII), 0, 4);
            write(new byte[]{1, 2, 3, 4}, 0, 4);
            write(new byte[]{0, 0, 0, 0}, 0, 4);
            // IEND chunk
            write(new byte[]{0, 0, 0, 0}, 0, 4);
            write("IEND".getBytes(StandardCharsets.US_ASCII), 0, 4);
            write(new byte[]{0, 0, 0, 0}, 0, 4);
        }}.toByteArray();

        byte[] cleanedPng = ExifStripper.stripMetadata(pngWithExif);
        String pngAscii = new String(cleanedPng, StandardCharsets.US_ASCII);
        assertFalse(pngAscii.contains("eXIf"));
        assertTrue(pngAscii.contains("IEND"));
    }
}
