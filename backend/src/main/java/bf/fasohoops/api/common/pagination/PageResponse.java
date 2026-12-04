package bf.fasohoops.api.common.pagination;

import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Enveloppe de pagination uniforme pour toutes les réponses paginées.
 *
 * <p>Format JSON :
 * <pre>{@code
 * {
 *   "content": [...],
 *   "page": 0,
 *   "size": 20,
 *   "totalElements": 150,
 *   "totalPages": 8
 * }
 * }</pre>
 *
 * <p>Utilisation : {@code PageResponse.of(page)} dans les contrôleurs.
 *
 * @param <T> type des éléments paginés
 */
public class PageResponse<T> {

    private final List<T> content;
    private final int page;
    private final int size;
    private final long totalElements;
    private final int totalPages;

    private PageResponse(Page<T> springPage) {
        this.content = springPage.getContent();
        this.page = springPage.getNumber();
        this.size = springPage.getSize();
        this.totalElements = springPage.getTotalElements();
        this.totalPages = springPage.getTotalPages();
    }

    /**
     * Construit un {@code PageResponse} à partir d'un {@link Page} Spring.
     *
     * @param springPage page Spring Data
     * @param <T>        type des éléments
     * @return réponse paginée
     */
    public static <T> PageResponse<T> of(Page<T> springPage) {
        return new PageResponse<>(springPage);
    }

    public List<T> getContent()     { return content; }
    public int     getPage()        { return page; }
    public int     getSize()        { return size; }
    public long    getTotalElements(){ return totalElements; }
    public int     getTotalPages()  { return totalPages; }
}
