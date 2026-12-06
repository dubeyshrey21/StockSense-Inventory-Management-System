package com.app.inventory.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.app.inventory.entity.Supplier;
import com.app.inventory.repository.SupplierRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/suppliers")
public class SupplierController {

	 private final SupplierRepository repo;
	    public SupplierController(SupplierRepository repo) { this.repo = repo; }

	    @GetMapping 
	    public List<Supplier> all() { 
	    	return repo.findAll(); 
	    	}
	    @PostMapping
	    public Supplier create(@Valid @RequestBody Supplier s) { 
	    	return repo.save(s); 
	    	}
}
