package com.app.inventory.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

@Entity
public class Product {

	 @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long id;
	    @NotBlank
	    private String name;
	    private String category;
	    @Min(0)
	    private int stock;
	    private int reorderLevel = 5;
	    @PositiveOrZero
	    private double costPrice;
	    @PositiveOrZero
	    private double sellingPrice;
	    private int warrantyMonths;
	    @ManyToOne
	    private Supplier supplier;
		public Long getId() {
			return id;
		}
		public void setId(Long id) {
			this.id = id;
		}
		public String getName() {
			return name;
		}
		public void setName(String name) {
			this.name = name;
		}
		public String getCategory() {
			return category;
		}
		public void setCategory(String category) {
			this.category = category;
		}
		public int getStock() {
			return stock;
		}
		public void setStock(int stock) {
			this.stock = stock;
		}
		public int getReorderLevel() {
			return reorderLevel;
		}
		public void setReorderLevel(int reorderLevel) {
			this.reorderLevel = reorderLevel;
		}
		public double getCostPrice() {
			return costPrice;
		}
		public void setCostPrice(double costPrice) {
			this.costPrice = costPrice;
		}
		public double getSellingPrice() {
			return sellingPrice;
		}
		public void setSellingPrice(double sellingPrice) {
			this.sellingPrice = sellingPrice;
		}
		public int getWarrantyMonths() {
			return warrantyMonths;
		}
		public void setWarrantyMonths(int warrantyMonths) {
			this.warrantyMonths = warrantyMonths;
		}
		public Supplier getSupplier() {
			return supplier;
		}
		public void setSupplier(Supplier supplier) {
			this.supplier = supplier;
		}
	    
}
