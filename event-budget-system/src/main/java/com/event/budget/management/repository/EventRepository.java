package com.event.budget.management.repository;

import com.event.budget.management.entity.Event;
import com.event.budget.management.entity.enums.EventStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByStatus(EventStatus status);
    List<Event> findByCreatedById(Long userId);
}
