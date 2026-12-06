package com.app.inventory.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.app.inventory.entity.Sale;
import com.app.inventory.repository.SaleRepository;
import com.app.inventory.service.SaleService;

@RestController
@RequestMapping("/api/sales")
public class SaleController {
	private final SaleService service;
	private final SaleRepository repo;

	public SaleController(SaleService service, SaleRepository repo) {
		this.service = service;
		this.repo = repo;
	}

	public record SaleRequest(Long productId, int quantity) {
	}

	@GetMapping
	public List<Sale> all() {
		return repo.findAll();
	}

	@PostMapping
	public Sale create(@RequestBody SaleRequest r) {
		return service.recordSale(r.productId(), r.quantity());
	}

}
