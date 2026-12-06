package com.app.inventory.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

import com.app.inventory.dto.ForecastDto;
import com.app.inventory.entity.Product;
import com.app.inventory.repository.*;

/**
 * Simple demand forecasting: average daily sales over the last 30 days
 * (moving average). Can later be upgraded to weighted / seasonal models.
 */
@Service
public class ForecastService {
    private static final int WINDOW_DAYS = 30;
    private final ProductRepository productRepo;
    private final SaleRepository saleRepo;

    public ForecastService(ProductRepository productRepo, SaleRepository saleRepo) {
        this.productRepo = productRepo;
        this.saleRepo = saleRepo;
    }

    public List<ForecastDto> forecastAll() {
        return productRepo.findAll().stream().map(this::forecast).toList();
    }

    public ForecastDto forecast(Product p) {
        long sold = saleRepo.totalSoldSince(p.getId(), LocalDate.now().minusDays(WINDOW_DAYS));
        double avgDaily = sold / (double) WINDOW_DAYS;
        Integer daysLeft = avgDaily > 0 ? (int) Math.floor(p.getStock() / avgDaily) : null;

        int leadTime = p.getSupplier() != null ? p.getSupplier().getLeadTimeDays() : 7;
        int safetyDays = 7;
        int target = (int) Math.ceil(avgDaily * (leadTime + safetyDays));
        int reorderQty = Math.max(0, target - p.getStock());

        String status;
        if (avgDaily == 0) status = "NOT_SELLING";
        else if (daysLeft <= leadTime) status = "REORDER_NOW";
        else if (p.getStock() <= p.getReorderLevel()) status = "LOW_STOCK";
        else status = "HEALTHY";

        return new ForecastDto(p.getId(), p.getName(), p.getStock(),
                Math.round(avgDaily * 100.0) / 100.0, daysLeft, reorderQty, status);
    }
}
