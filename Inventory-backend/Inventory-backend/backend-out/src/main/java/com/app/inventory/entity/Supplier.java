package com.app.inventory.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotBlank;

@Entity
public class Supplier {
	
	 @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long id;
	    @NotBlank
	    private String name;
	    private String phone;
	    private int leadTimeDays = 7; // average days to deliver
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
		public String getPhone() {
			return phone;
		}
		public void setPhone(String phone) {
			this.phone = phone;
		}
		public int getLeadTimeDays() {
			return leadTimeDays;
		}
		public void setLeadTimeDays(int leadTimeDays) {
			this.leadTimeDays = leadTimeDays;
		}
	    

}
