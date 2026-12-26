package bf.fasohoops.api.profile;

import bf.fasohoops.api.common.media.ExifStripper;
import bf.fasohoops.api.players.PlayerProfileService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class UserProfilePortfolioService {

    private static final int MAX_IMAGE_BYTES = 2 * 1024 * 1024;
    private static final int MAX_VIDEO_BYTES = 4 * 1024 * 1024;

    private final JdbcTemplate jdbc;

    public UserProfilePortfolioService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public FullUserProfileDto getMyProfile(UUID accountId) {
        var rows = jdbc.query("""
                SELECT a.id,
                       a.email,
                       a.full_name,
                       a.role,
                       a.validation_status,
                       a.city,
                       u.avatar_url,
                       u.bio,
                       u.phone,
                       cp.club_name,
                       cp.league,
                       cp.registration_number,
                       coach.certification_level,
                       coach.experience_years,
                       coach.specialty,
                       ap.agency_name,
                       ap.license_number
                  FROM accounts a
                  LEFT JOIN user_profiles u ON u.account_id = a.id
                  LEFT JOIN club_profiles cp ON cp.account_id = a.id
                  LEFT JOIN coach_profiles coach ON coach.account_id = a.id
                  LEFT JOIN agent_profiles ap ON ap.account_id = a.id
                 WHERE a.id = ?
                """, (rs, n) -> new ProfileBaseRow(
                rs.getObject("id", UUID.class),
                rs.getString("email"),
                rs.getString("full_name"),
                rs.getString("role"),
                rs.getString("validation_status"),
                rs.getString("city"),
                rs.getString("avatar_url"),
                rs.getString("bio"),
                rs.getString("phone"),
                rs.getString("club_name"),
                rs.getString("league"),
                rs.getString("registration_number"),
                rs.getString("certification_level"),
                (Integer) rs.getObject("experience_years"),
                rs.getString("specialty"),
                rs.getString("agency_name"),
                rs.getString("license_number")
        ), accountId);

        if (rows.isEmpty()) {
            throw new PlayerProfileService.ProfileFailure(404, "ACCOUNT_NOT_FOUND", "Compte introuvable.");
        }
        ProfileBaseRow base = rows.get(0);
        return new FullUserProfileDto(
                base.id().toString(),
                base.email(),
                base.fullName(),
                base.role(),
                base.validationStatus(),
                base.city(),
                base.avatarUrl(),
                base.bio(),
                base.phone(),
                base.clubName(),
                base.league(),
                base.registrationNumber(),
                base.certificationLevel(),
                base.experienceYears(),
                base.specialty(),
                base.agencyName(),
                base.licenseNumber(),
                listAchievements(accountId),
                listPortfolioItems(accountId)
        );
    }

    @Transactional
    public FullUserProfileDto updateMyProfile(UUID accountId, UpdateUserProfileRequest request) {
        String existingRole = jdbc.queryForObject("SELECT role FROM accounts WHERE id = ?", String.class, accountId);

        if (request.fullName() != null && !request.fullName().isBlank()) {
            jdbc.update("UPDATE accounts SET full_name = ?, updated_at = NOW() WHERE id = ?",
                    request.fullName().trim(), accountId);
        }
        if (request.city() != null && !request.city().isBlank()) {
            jdbc.update("UPDATE accounts SET city = ?, updated_at = NOW() WHERE id = ?",
                    request.city().trim(), accountId);
        }

        jdbc.update("""
                INSERT INTO user_profiles(account_id, bio, phone)
                VALUES (?, ?, ?)
                ON CONFLICT (account_id) DO UPDATE
                   SET bio = COALESCE(EXCLUDED.bio, user_profiles.bio),
                       phone = COALESCE(EXCLUDED.phone, user_profiles.phone),
                       updated_at = NOW()
                """, accountId, trimToNull(request.bio()), trimToNull(request.phone()));

        if ("CLUB".equals(existingRole)) {
            jdbc.update("""
                    INSERT INTO club_profiles(account_id, club_name, city, league, registration_number)
                    VALUES (?, COALESCE(?, 'Mon Club'), COALESCE(?, 'Ouagadougou'), ?, ?)
                    ON CONFLICT (account_id) DO UPDATE
                       SET club_name = COALESCE(NULLIF(TRIM(EXCLUDED.club_name), ''), club_profiles.club_name),
                           city = COALESCE(NULLIF(TRIM(EXCLUDED.city), ''), club_profiles.city),
                           league = COALESCE(EXCLUDED.league, club_profiles.league),
                           registration_number = COALESCE(EXCLUDED.registration_number, club_profiles.registration_number),
                           updated_at = NOW()
                    """,
                    accountId,
                    trimToNull(request.clubName()) != null ? trimToNull(request.clubName()) : trimToNull(request.fullName()),
                    trimToNull(request.city()),
                    trimToNull(request.league()),
                    trimToNull(request.registrationNumber()));
        } else if ("COACH".equals(existingRole)) {
            jdbc.update("""
                    INSERT INTO coach_profiles(account_id, certification_level, experience_years, specialty)
                    VALUES (?, ?, ?, ?)
                    ON CONFLICT (account_id) DO UPDATE
                       SET certification_level = COALESCE(EXCLUDED.certification_level, coach_profiles.certification_level),
                           experience_years = COALESCE(EXCLUDED.experience_years, coach_profiles.experience_years),
                           specialty = COALESCE(EXCLUDED.specialty, coach_profiles.specialty),
                           updated_at = NOW()
                    """,
                    accountId,
                    trimToNull(request.certificationLevel()),
                    request.experienceYears(),
                    trimToNull(request.specialty()));
        } else if ("AGENT".equals(existingRole)) {
            jdbc.update("""
                    INSERT INTO agent_profiles(account_id, agency_name, license_number)
                    VALUES (?, ?, ?)
                    ON CONFLICT (account_id) DO UPDATE
                       SET agency_name = COALESCE(EXCLUDED.agency_name, agent_profiles.agency_name),
                           license_number = COALESCE(EXCLUDED.license_number, agent_profiles.license_number),
                           updated_at = NOW()
                    """,
                    accountId,
                    trimToNull(request.agencyName()),
                    trimToNull(request.licenseNumber()));
        }

        return getMyProfile(accountId);
    }

    @Transactional
    public MediaUploadDto uploadAvatar(UUID accountId, MultipartFile file) {
        StoredAsset stored = storeValidatedMedia(accountId, file, true);
        String url = "/api/v1/media/" + stored.id();
        jdbc.update("""
                INSERT INTO user_profiles(account_id, avatar_url)
                VALUES (?, ?)
                ON CONFLICT (account_id) DO UPDATE
                   SET avatar_url = EXCLUDED.avatar_url,
                       updated_at = NOW()
                """, accountId, url);
        return new MediaUploadDto(stored.id().toString(), url, stored.contentType(), stored.mediaKind(), stored.sizeBytes());
    }

    @Transactional
    public PortfolioItemDto uploadPortfolioMedia(UUID accountId,
                                                 MultipartFile file,
                                                 String title,
                                                 String category,
                                                 String description) {
        StoredAsset stored = storeValidatedMedia(accountId, file, false);
        UUID itemId = UUID.randomUUID();
        String url = "/api/v1/media/" + stored.id();
        String safeTitle = requireTitle(title, file.getOriginalFilename());
        String safeCategory = normalizeCategory(category, "MATCH");

        jdbc.update("""
                INSERT INTO user_portfolio_items(id, account_id, media_kind, media_url, asset_id, title, category, description)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """, itemId, accountId, stored.mediaKind(), url, stored.id(), safeTitle, safeCategory, trimToNull(description));

        if ("VIDEO".equals(stored.mediaKind())) {
            jdbc.update("UPDATE player_profiles SET video_url = COALESCE(video_url, ?), updated_at = NOW() WHERE account_id = ?",
                    url, accountId);
        }

        return findPortfolioItem(itemId);
    }

    @Transactional
    public PortfolioItemDto addPortfolioLink(UUID accountId, CreateMediaLinkRequest request) {
        String cleanUrl = sanitizeHttpsUrl(request.mediaUrl());
        String kind = "VIDEO".equalsIgnoreCase(request.mediaKind()) ? "VIDEO" : "IMAGE";
        UUID itemId = UUID.randomUUID();
        String safeTitle = requireTitle(request.title(), "Média sportif");
        String safeCategory = normalizeCategory(request.category(), "HIGHLIGHT");

        jdbc.update("""
                INSERT INTO user_portfolio_items(id, account_id, media_kind, media_url, asset_id, title, category, description)
                VALUES (?, ?, ?, ?, NULL, ?, ?, ?)
                """, itemId, accountId, kind, cleanUrl, safeTitle, safeCategory, trimToNull(request.description()));

        if ("VIDEO".equals(kind)) {
            jdbc.update("UPDATE player_profiles SET video_url = COALESCE(video_url, ?), updated_at = NOW() WHERE account_id = ?",
                    cleanUrl, accountId);
        }

        return findPortfolioItem(itemId);
    }

    @Transactional
    public void deletePortfolioItem(UUID accountId, UUID itemId) {
        var rows = jdbc.query(
                "SELECT asset_id FROM user_portfolio_items WHERE id = ? AND account_id = ?",
                (rs, n) -> (UUID) rs.getObject("asset_id"), itemId, accountId);
        if (rows.isEmpty()) {
            throw new PlayerProfileService.ProfileFailure(404, "PORTFOLIO_ITEM_NOT_FOUND", "Élément introuvable.");
        }
        UUID assetId = rows.get(0);
        jdbc.update("DELETE FROM user_portfolio_items WHERE id = ? AND account_id = ?", itemId, accountId);
        if (assetId != null) {
            jdbc.update("DELETE FROM user_media_assets WHERE id = ? AND account_id = ?", assetId, accountId);
        }
    }

    @Transactional
    public AchievementDto addAchievement(UUID accountId, CreateAchievementRequest request) {
        UUID achievementId = UUID.randomUUID();
        String safeTitle = requireTitle(request.title(), null);
        String safeCategory = normalizeCategory(request.category(), "DISTINCTION");

        jdbc.update("""
                INSERT INTO user_achievements(id, account_id, title, season, category, highlight_stat, description)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                achievementId,
                accountId,
                safeTitle,
                trimToNull(request.season()),
                safeCategory,
                trimToNull(request.highlightStat()),
                trimToNull(request.description()));

        return jdbc.queryForObject("""
                SELECT id, title, season, category, highlight_stat, description, created_at
                  FROM user_achievements
                 WHERE id = ?
                """, (rs, n) -> new AchievementDto(
                rs.getString("id"),
                rs.getString("title"),
                rs.getString("season"),
                rs.getString("category"),
                rs.getString("highlight_stat"),
                rs.getString("description"),
                rs.getTimestamp("created_at").toInstant()
        ), achievementId);
    }

    @Transactional
    public void deleteAchievement(UUID accountId, UUID achievementId) {
        int deleted = jdbc.update(
                "DELETE FROM user_achievements WHERE id = ? AND account_id = ?",
                achievementId, accountId);
        if (deleted == 0) {
            throw new PlayerProfileService.ProfileFailure(404, "ACHIEVEMENT_NOT_FOUND", "Exploit introuvable.");
        }
    }

    public List<AchievementDto> listAchievements(UUID accountId) {
        return jdbc.query("""
                SELECT id, title, season, category, highlight_stat, description, created_at
                  FROM user_achievements
                 WHERE account_id = ?
                 ORDER BY created_at DESC
                 LIMIT 30
                """, (rs, n) -> new AchievementDto(
                rs.getString("id"),
                rs.getString("title"),
                rs.getString("season"),
                rs.getString("category"),
                rs.getString("highlight_stat"),
                rs.getString("description"),
                rs.getTimestamp("created_at").toInstant()
        ), accountId);
    }

    public List<PortfolioItemDto> listPortfolioItems(UUID accountId) {
        return jdbc.query("""
                SELECT id, media_kind, media_url, title, category, description, created_at
                  FROM user_portfolio_items
                 WHERE account_id = ?
                 ORDER BY created_at DESC
                 LIMIT 40
                """, (rs, n) -> new PortfolioItemDto(
                rs.getString("id"),
                rs.getString("media_kind"),
                rs.getString("media_url"),
                rs.getString("title"),
                rs.getString("category"),
                rs.getString("description"),
                rs.getTimestamp("created_at").toInstant()
        ), accountId);
    }

    public MediaBinaryDto loadMediaAsset(UUID assetId) {
        var rows = jdbc.query("""
                SELECT content_type, media_kind, file_name, bytes
                  FROM user_media_assets
                 WHERE id = ?
                """, (rs, n) -> new MediaBinaryDto(
                rs.getString("content_type"),
                rs.getString("media_kind"),
                rs.getString("file_name"),
                rs.getBytes("bytes")
        ), assetId);
        if (rows.isEmpty()) {
            throw new PlayerProfileService.ProfileFailure(404, "MEDIA_NOT_FOUND", "Média introuvable.");
        }
        return rows.get(0);
    }

    private PortfolioItemDto findPortfolioItem(UUID itemId) {
        return jdbc.queryForObject("""
                SELECT id, media_kind, media_url, title, category, description, created_at
                  FROM user_portfolio_items
                 WHERE id = ?
                """, (rs, n) -> new PortfolioItemDto(
                rs.getString("id"),
                rs.getString("media_kind"),
                rs.getString("media_url"),
                rs.getString("title"),
                rs.getString("category"),
                rs.getString("description"),
                rs.getTimestamp("created_at").toInstant()
        ), itemId);
    }

    private StoredAsset storeValidatedMedia(UUID accountId, MultipartFile file, boolean imageOnly) {
        if (file == null || file.isEmpty()) {
            throw new PlayerProfileService.ProfileFailure(400, "EMPTY_MEDIA_FILE", "Veuillez sélectionner un fichier valide.");
        }
        byte[] rawBytes;
        try {
            rawBytes = file.getBytes();
        } catch (IOException e) {
            throw new PlayerProfileService.ProfileFailure(400, "MEDIA_READ_ERROR", "Lecture du fichier impossible.");
        }

        DetectedMedia detected = detectAndSanitize(rawBytes, imageOnly);
        UUID assetId = UUID.randomUUID();
        String safeFileName = sanitizeFileName(file.getOriginalFilename());

        jdbc.update("""
                INSERT INTO user_media_assets(id, account_id, content_type, media_kind, file_name, size_bytes, bytes)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, assetId, accountId, detected.contentType(), detected.mediaKind(), safeFileName, detected.bytes().length, detected.bytes());

        return new StoredAsset(assetId, detected.contentType(), detected.mediaKind(), detected.bytes().length);
    }

    private static DetectedMedia detectAndSanitize(byte[] rawBytes, boolean imageOnly) {
        if (isJpeg(rawBytes) || isPng(rawBytes)) {
            if (rawBytes.length > MAX_IMAGE_BYTES) {
                throw new PlayerProfileService.ProfileFailure(413, "IMAGE_TOO_LARGE",
                        "L'image dépasse la taille maximale autorisée (2 Mo).");
            }
            byte[] stripped = ExifStripper.stripMetadata(rawBytes);
            String ct = isJpeg(rawBytes) ? "image/jpeg" : "image/png";
            return new DetectedMedia("IMAGE", ct, stripped);
        }
        if (isWebp(rawBytes)) {
            if (rawBytes.length > MAX_IMAGE_BYTES) {
                throw new PlayerProfileService.ProfileFailure(413, "IMAGE_TOO_LARGE",
                        "L'image WebP dépasse la taille maximale autorisée (2 Mo).");
            }
            return new DetectedMedia("IMAGE", "image/webp", rawBytes);
        }
        if (!imageOnly) {
            if (isMp4(rawBytes)) {
                if (rawBytes.length > MAX_VIDEO_BYTES) {
                    throw new PlayerProfileService.ProfileFailure(413, "VIDEO_TOO_LARGE",
                            "La vidéo MP4 directe est limitée à 4 Mo (pour des vidéos plus longues, ajoutez un lien YouTube/Vimeo HTTPS).");
                }
                return new DetectedMedia("VIDEO", "video/mp4", rawBytes);
            }
            if (isWebm(rawBytes)) {
                if (rawBytes.length > MAX_VIDEO_BYTES) {
                    throw new PlayerProfileService.ProfileFailure(413, "VIDEO_TOO_LARGE",
                            "La vidéo WebM directe est limitée à 4 Mo (utilisez un lien HTTPS pour les vidéos longues).");
                }
                return new DetectedMedia("VIDEO", "video/webm", rawBytes);
            }
        }
        throw new PlayerProfileService.ProfileFailure(400, "UNSUPPORTED_MEDIA_FORMAT",
                imageOnly
                        ? "Format image non supporté (JPEG, PNG ou WebP requis)."
                        : "Format non supporté (JPEG/PNG/WebP jusqu'à 2 Mo ou MP4/WebM jusqu'à 4 Mo).");
    }

    private static boolean isJpeg(byte[] d) {
        return d.length >= 3 && (d[0] & 0xFF) == 0xFF && (d[1] & 0xFF) == 0xD8 && (d[2] & 0xFF) == 0xFF;
    }

    private static boolean isPng(byte[] d) {
        return d.length >= 8
                && (d[0] & 0xFF) == 0x89
                && d[1] == 'P'
                && d[2] == 'N'
                && d[3] == 'G';
    }

    private static boolean isWebp(byte[] d) {
        return d.length >= 12
                && "RIFF".equals(new String(d, 0, 4, StandardCharsets.US_ASCII))
                && "WEBP".equals(new String(d, 8, 4, StandardCharsets.US_ASCII));
    }

    private static boolean isMp4(byte[] d) {
        return d.length >= 12 && "ftyp".equals(new String(d, 4, 4, StandardCharsets.US_ASCII));
    }

    private static boolean isWebm(byte[] d) {
        return d.length >= 4
                && (d[0] & 0xFF) == 0x1A
                && (d[1] & 0xFF) == 0x45
                && (d[2] & 0xFF) == 0xDF
                && (d[3] & 0xFF) == 0xA3;
    }

    private static String sanitizeHttpsUrl(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new PlayerProfileService.ProfileFailure(400, "INVALID_MEDIA_URL", "L'URL du média est requise.");
        }
        String trimmed = raw.trim();
        if (!trimmed.startsWith("https://") || trimmed.length() > 600) {
            throw new PlayerProfileService.ProfileFailure(400, "INVALID_MEDIA_URL",
                    "Veuillez fournir une URL HTTPS valide (max 600 caractères).");
        }
        return trimmed;
    }

    private static String requireTitle(String raw, String fallback) {
        String candidate = raw != null && !raw.isBlank() ? raw.trim() : (fallback == null ? "" : fallback.trim());
        if (candidate.isBlank()) {
            throw new PlayerProfileService.ProfileFailure(400, "TITLE_REQUIRED", "Un titre est requis.");
        }
        return candidate.length() > 140 ? candidate.substring(0, 140) : candidate;
    }

    private static String normalizeCategory(String raw, String fallback) {
        if (raw == null || raw.isBlank()) return fallback;
        String norm = raw.trim().toUpperCase(Locale.ROOT);
        return norm.length() > 60 ? norm.substring(0, 60) : norm;
    }

    private static String sanitizeFileName(String raw) {
        if (raw == null || raw.isBlank()) return "upload";
        String cleaned = raw.replaceAll("[^a-zA-Z0-9._-]", "_");
        return cleaned.length() > 120 ? cleaned.substring(0, 120) : cleaned;
    }

    private static String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private record ProfileBaseRow(
            UUID id,
            String email,
            String fullName,
            String role,
            String validationStatus,
            String city,
            String avatarUrl,
            String bio,
            String phone,
            String clubName,
            String league,
            String registrationNumber,
            String certificationLevel,
            Integer experienceYears,
            String specialty,
            String agencyName,
            String licenseNumber
    ) {}

    private record StoredAsset(UUID id, String contentType, String mediaKind, int sizeBytes) {}
    private record DetectedMedia(String mediaKind, String contentType, byte[] bytes) {}

    public record MediaBinaryDto(String contentType, String mediaKind, String fileName, byte[] bytes) {}
    public record MediaUploadDto(String assetId, String mediaUrl, String contentType, String mediaKind, int sizeBytes) {}

    public record PortfolioItemDto(
            String id,
            String mediaKind,
            String mediaUrl,
            String title,
            String category,
            String description,
            Instant createdAt
    ) {}

    public record AchievementDto(
            String id,
            String title,
            String season,
            String category,
            String highlightStat,
            String description,
            Instant createdAt
    ) {}

    public record FullUserProfileDto(
            String id,
            String email,
            String fullName,
            String role,
            String validationStatus,
            String city,
            String avatarUrl,
            String bio,
            String phone,
            String clubName,
            String league,
            String registrationNumber,
            String certificationLevel,
            Integer experienceYears,
            String specialty,
            String agencyName,
            String licenseNumber,
            List<AchievementDto> achievements,
            List<PortfolioItemDto> portfolio
    ) {}

    public record UpdateUserProfileRequest(
            String fullName,
            String city,
            String bio,
            String phone,
            String clubName,
            String league,
            String registrationNumber,
            String certificationLevel,
            Integer experienceYears,
            String specialty,
            String agencyName,
            String licenseNumber
    ) {}

    public record CreateMediaLinkRequest(
            String mediaKind,
            String mediaUrl,
            String title,
            String category,
            String description
    ) {}

    public record CreateAchievementRequest(
            String title,
            String season,
            String category,
            String highlightStat,
            String description
    ) {}
}
