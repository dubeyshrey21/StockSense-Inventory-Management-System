package com.app.inventory.dto;

public record ForecastDto(Long productId, String productName, int currentStock,
        double avgDailySales, Integer daysUntilStockout,
        int suggestedReorderQty, String status) {}
