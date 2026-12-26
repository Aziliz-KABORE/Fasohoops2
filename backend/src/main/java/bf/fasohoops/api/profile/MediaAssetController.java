package bf.fasohoops.api.profile;

import io.swagger.v3.oas.annotations.Operation;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/media")
public class MediaAssetController {

    private final UserProfilePortfolioService service;

    public MediaAssetController(UserProfilePortfolioService service) {
        this.service = service;
    }

    @GetMapping("/{assetId}")
    @Operation(summary = "Télécharger / afficher un média sportif (photo ou vidéo)")
    public ResponseEntity<byte[]> getMedia(@PathVariable UUID assetId) {
        UserProfilePortfolioService.MediaBinaryDto asset = service.loadMediaAsset(assetId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(asset.contentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(1)).cachePublic())
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .header("X-Content-Type-Options", "nosniff")
                .header("Content-Security-Policy", "default-src 'none'")
                .body(asset.bytes());
    }
}
