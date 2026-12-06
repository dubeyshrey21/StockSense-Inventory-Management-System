package com.app.inventory.controller;

import com.app.inventory.dto.ForecastDto;
import com.app.inventory.entity.Sale;
import com.app.inventory.repository.SaleRepository;
import com.app.inventory.service.ForecastService;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {
    private final ForecastService forecastService;
    private final SaleRepository saleRepo;

    public AnalyticsController(ForecastService forecastService, SaleRepository saleRepo) {
        this.forecastService = forecastService;
        this.saleRepo = saleRepo;
    }

    @GetMapping("/forecast")
    public List<ForecastDto> forecast() { return forecastService.forecastAll(); }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        double revenue = 0, profit = 0;
        for (Sale s : saleRepo.findAll()) {
            revenue += s.getUnitPrice() * s.getQuantity();
            profit += (s.getUnitPrice() - s.getProduct().getCostPrice()) * s.getQuantity();
        }
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("totalRevenue", revenue);
        m.put("totalProfit", profit);
        m.put("totalSales", saleRepo.count());
        return m;
    }
}
