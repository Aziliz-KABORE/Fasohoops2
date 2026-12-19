package bf.fasohoops.api.common.media;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;

/**
 * Strips EXIF, GPS, XMP, IPTC, and comment metadata segments from JPEG and PNG byte streams
 * before storage or publication (section 6.3 / 3.2 privacy requirement).
 */
public final class ExifStripper {

    private static final byte[] PNG_SIGNATURE = new byte[]{
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A
    };

    private ExifStripper() {}

    public static byte[] stripMetadata(byte[] input) {
        if (input == null || input.length < 4) {
            throw new IllegalArgumentException("Contenu image vide ou invalide.");
        }
        if (isJpeg(input)) {
            return stripJpeg(input);
        }
        if (isPng(input)) {
            return stripPng(input);
        }
        throw new IllegalArgumentException("Format image non supporté (JPEG ou PNG requis).");
    }

    private static boolean isJpeg(byte[] data) {
        return (data[0] & 0xFF) == 0xFF && (data[1] & 0xFF) == 0xD8;
    }

    private static boolean isPng(byte[] data) {
        return data.length >= 8 && Arrays.equals(Arrays.copyOfRange(data, 0, 8), PNG_SIGNATURE);
    }

    private static byte[] stripJpeg(byte[] data) {
        ByteArrayOutputStream out = new ByteArrayOutputStream(data.length);
        out.write(0xFF);
        out.write(0xD8);
        int i = 2;
        while (i < data.length) {
            if ((data[i] & 0xFF) != 0xFF) {
                out.write(data, i, data.length - i);
                break;
            }
            while (i < data.length && (data[i] & 0xFF) == 0xFF) {
                i++;
            }
            if (i >= data.length) {
                break;
            }
            int marker = data[i++] & 0xFF;
            if (marker == 0xD9 || marker == 0xDA) {
                // EOI or SOS (Start Of Scan — image entropy data follows directly)
                out.write(0xFF);
                out.write(marker);
                if (i < data.length) {
                    out.write(data, i, data.length - i);
                }
                break;
            }
            if (marker == 0x00 || (marker >= 0xD0 && marker <= 0xD7)) {
                out.write(0xFF);
                out.write(marker);
                continue;
            }
            if (i + 1 >= data.length) {
                break;
            }
            int length = ((data[i] & 0xFF) << 8) | (data[i + 1] & 0xFF);
            if (length < 2 || i + length > data.length) {
                throw new IllegalArgumentException("Segment JPEG corrompu.");
            }
            // Strip APP1 (EXIF/XMP), APP2..APP15 (except APP0/JFIF), and COM (0xFE)
            boolean strip = (marker >= 0xE1 && marker <= 0xEF) || marker == 0xFE;
            if (!strip) {
                out.write(0xFF);
                out.write(marker);
                out.write(data, i, length);
            }
            i += length;
        }
        return out.toByteArray();
    }

    private static byte[] stripPng(byte[] data) {
        ByteArrayOutputStream out = new ByteArrayOutputStream(data.length);
        out.write(PNG_SIGNATURE, 0, PNG_SIGNATURE.length);
        int i = 8;
        while (i + 12 <= data.length) {
            int length = ((data[i] & 0xFF) << 24)
                    | ((data[i + 1] & 0xFF) << 16)
                    | ((data[i + 2] & 0xFF) << 8)
                    | (data[i + 3] & 0xFF);
            if (length < 0 || i + 12 + length > data.length) {
                throw new IllegalArgumentException("Chunk PNG corrompu.");
            }
            String type = new String(data, i + 4, 4, StandardCharsets.US_ASCII);
            boolean strip = "eXIf".equals(type) || "tEXt".equals(type) || "zTXt".equals(type) || "iTXt".equals(type);
            if (!strip) {
                out.write(data, i, 12 + length);
            }
            i += 12 + length;
            if ("IEND".equals(type)) {
                break;
            }
        }
        return out.toByteArray();
    }
}
