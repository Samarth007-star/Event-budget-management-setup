package com.event.budget.management.controller;

import com.event.budget.management.dto.ApiResponse;
import com.event.budget.management.dto.request.EventRequest;
import com.event.budget.management.dto.response.EventResponse;
import com.event.budget.management.entity.enums.EventStatus;
import com.event.budget.management.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<EventResponse>> create(@Valid @RequestBody EventRequest req,
                                                             Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok("Event created", eventService.createEvent(req, auth)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<EventResponse>>> list() {
        return ResponseEntity.ok(ApiResponse.ok("Events", eventService.listEvents()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<EventResponse>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Event", eventService.getEvent(id)));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<EventResponse>> updateStatus(@PathVariable Long id,
                                                                   @RequestParam EventStatus status,
                                                                   Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok("Status updated", eventService.updateStatus(id, status, auth)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Object>> delete(@PathVariable Long id, Authentication auth) {
        eventService.deleteEvent(id, auth);
        return ResponseEntity.ok(ApiResponse.ok("Event deleted", null));
    }
}
