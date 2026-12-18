package bf.fasohoops.api.common.pagination;

import bf.fasohoops.api.auth.AuthService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.Map;
import java.util.Objects;

/**
 * Bounded pagination and explicit sort-field allowlist helper.
 * Prevents unbounded page sizes and arbitrary column injection in ORDER BY clauses.
 */
public final class BoundedPageRequest {

    public static final int DEFAULT_SIZE = 20;
    public static final int MAX_SIZE = 50;

    private BoundedPageRequest() {}

    public static Pageable of(Integer page, Integer size, String sortParam,
                              Map<String, String> allowedSortColumns, String defaultSortColumn) {
        int safePage = page == null || page < 0 ? 0 : page;
        int requestedSize = size == null || size < 1 ? DEFAULT_SIZE : size;
        int safeSize = Math.min(requestedSize, MAX_SIZE);

        if (sortParam == null || sortParam.isBlank()) {
            return PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, defaultSortColumn));
        }

        String[] parts = sortParam.split(",", 2);
        String field = parts[0].trim();
        String mappedColumn = allowedSortColumns.get(field);
        if (mappedColumn == null) {
            throw new AuthService.AuthFailure(400, "INVALID_SORT_FIELD",
                    "Champ de tri non autorisé : " + field);
        }

        Sort.Direction direction = Sort.Direction.ASC;
        if (parts.length == 2 && "desc".equalsIgnoreCase(parts[1].trim())) {
            direction = Sort.Direction.DESC;
        }
        return PageRequest.of(safePage, safeSize, Sort.by(Objects.requireNonNull(direction), mappedColumn));
    }
}
