package com.event.budget.management.repository;

import com.event.budget.management.entity.Reimbursement;
import com.event.budget.management.entity.enums.ApprovalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReimbursementRepository extends JpaRepository<Reimbursement, Long> {
    List<Reimbursement> findByRequestedById(Long userId);
    List<Reimbursement> findByStatus(ApprovalStatus status);
}
