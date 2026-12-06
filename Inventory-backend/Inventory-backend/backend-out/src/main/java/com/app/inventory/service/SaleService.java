package com.app.inventory.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.app.inventory.entity.Product;
import com.app.inventory.entity.Sale;
import com.app.inventory.repository.*;

@Service
public class SaleService {
    private final SaleRepository saleRepo;
    private final ProductRepository productRepo;

    public SaleService(SaleRepository saleRepo, ProductRepository productRepo) {
        this.saleRepo = saleRepo;
        this.productRepo = productRepo;
    }

    /** Records a sale and reduces stock in one transaction. */
    @Transactional
    public Sale recordSale(Long productId, int qty) {
        if (qty <= 0) throw new IllegalArgumentException("Quantity must be positive");
        Product p = productRepo.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        if (p.getStock() < qty) throw new IllegalStateException("Insufficient stock");
        p.setStock(p.getStock() - qty);
        Sale s = new Sale();
        s.setProduct(p);
        s.setQuantity(qty);
        s.setUnitPrice(p.getSellingPrice());
        return saleRepo.save(s);
    }
}
