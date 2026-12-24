package bf.fasohoops.api.event;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import bf.fasohoops.api.common.pagination.PageResponse;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/events")
@SecurityRequirement(name = "bearerAuth")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping
    @Operation(summary = "Créer un événement (club APPROVED uniquement)")
    @ResponseStatus(HttpStatus.CREATED)
    public Event createEvent(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody EventCreateRequest body) {

        UUID clubId = UUID.fromString(jwt.getSubject());
        return eventService.createEvent(
                clubId, body.title(), body.description(), body.eventType(),
                body.startAt(), body.endAt(), body.location(), body.city(),
                body.isPublic(), body.maxParticipants());
    }

    @GetMapping
    @Operation(summary = "Lister les événements d'un club ou rechercher des événements publics")
    public ResponseEntity<PageResponse<Event>> getEvents(
            @RequestParam(required = false) UUID clubId,
            @RequestParam(required = false) String eventType,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Boolean isPublic,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        PageRequest pageable = PageRequest.of(page, size);
        if (clubId != null) {
            var events = eventService.getEventsByClub(clubId);
            Page<Event> pageResult = new PageImpl<>(events, pageable, events.size());
            return ResponseEntity.ok(PageResponse.of(pageResult));
        } else {
            List<Event> events = eventService.searchEvents(eventType, city, isPublic);
            Page<Event> pageResult = new PageImpl<>(events, pageable, events.size());
            return ResponseEntity.ok(PageResponse.of(pageResult));
        }
    }

    @GetMapping("/{eventId}")
    @Operation(summary = "Récupérer un événement par ID")
    public Event getEvent(@PathVariable UUID eventId) {
        return eventService.getEventById(eventId);
    }

    @PutMapping("/{eventId}")
    @Operation(summary = "Mettre à jour un événement")
    public Event updateEvent(
            @PathVariable UUID eventId,
            @Valid @RequestBody EventUpdateRequest body) {
        return eventService.updateEvent(
                eventId, body.title(), body.description(), body.eventType(),
                body.startAt(), body.endAt(), body.location(), body.city(),
                body.isPublic(), body.maxParticipants());
    }

    @DeleteMapping("/{eventId}")
    @Operation(summary = "Supprimer un événement")
    public ResponseEntity<Void> deleteEvent(@PathVariable UUID eventId) {
        eventService.deleteEvent(eventId);
        return ResponseEntity.noContent().build();
    }

    // --- Request/Response DTOs ---

    public record EventCreateRequest(
            @NotBlank @Size(min = 4, max = 200) String title,
            @NotBlank @Size(min = 10, max = 2000) String description,
            @NotBlank @Size(min = 1, max = 50) String eventType,
            @Future LocalDateTime startAt,
            @Future LocalDateTime endAt,
            @NotBlank @Size(min = 1, max = 300) String location,
            @NotBlank @Size(min = 1, max = 100) String city,
            Boolean isPublic,
            Integer maxParticipants
    ) {}

    public record EventUpdateRequest(
            @Size(max = 200) String title,
            @Size(max = 2000) String description,
            @Size(max = 50) String eventType,
            LocalDateTime startAt,
            LocalDateTime endAt,
            @Size(max = 300) String location,
            @Size(max = 100) String city,
            Boolean isPublic,
            Integer maxParticipants
    ) {}

    public record EventResponse(
            UUID id,
            UUID clubAccountId,
            String title,
            String description,
            String eventType,
            LocalDateTime startAt,
            LocalDateTime endAt,
            String location,
            String city,
            Boolean isPublic,
            Integer maxParticipants,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {
        public static EventResponse from(Event event) {
            return new EventResponse(
                    event.id(),
                    event.clubAccountId(),
                    event.title(),
                    event.description(),
                    event.eventType(),
                    event.startAt(),
                    event.endAt(),
                    event.location(),
                    event.city(),
                    event.isPublic(),
                    event.maxParticipants(),
                    event.createdAt(),
                    event.updatedAt()
            );
        }
    }
}
