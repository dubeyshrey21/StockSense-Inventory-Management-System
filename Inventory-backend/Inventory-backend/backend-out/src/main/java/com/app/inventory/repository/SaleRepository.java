package com.app.inventory.repository;

import java.time.LocalDate;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.app.inventory.entity.Sale;

public interface SaleRepository extends JpaRepository<Sale, Long> {
    @Query("SELECT COALESCE(SUM(s.quantity),0) FROM Sale s WHERE s.product.id = :pid AND s.saleDate >= :from")
    long totalSoldSince(@Param("pid") Long productId, @Param("from") LocalDate from);
}
