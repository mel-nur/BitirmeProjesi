package com.melikenur.bitirmeProjesi.controller;

import com.melikenur.bitirmeProjesi.entity.CustomerCompany;
import com.melikenur.bitirmeProjesi.service.CustomerCompanyService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/customers")
public class CustomerCompanyController {

    private final CustomerCompanyService customerCompanyService;

    public CustomerCompanyController(CustomerCompanyService customerCompanyService) {
        this.customerCompanyService = customerCompanyService;
    }

    // GET Uç Noktası: Tüm müşteri şirketlerini listeleme
    // Örn: GET /api/v1/customers
    @GetMapping
    public ResponseEntity<List<CustomerCompany>> getAllCustomers() {
        List<CustomerCompany> customers = customerCompanyService.findAllCustomers();
        return new ResponseEntity<>(customers, HttpStatus.OK);
    }

    // POST Uç Noktası: Yeni müşteri şirket kaydı oluşturma (Veri Oluşturma)
    // Örn: POST /api/v1/customers
    @PostMapping
    public ResponseEntity<CustomerCompany> createCustomer(@RequestBody CustomerCompany customer) {
        CustomerCompany savedCustomer = customerCompanyService.saveOrUpdateCustomer(customer);
        // HTTP 201 Created (Başarıyla Oluşturuldu) döndür
        return new ResponseEntity<>(savedCustomer, HttpStatus.CREATED);
    }

    // GET Uç Noktası: ID ile tek bir müşteri şirketini getir (Veri Listeleme)
    // Örn: GET /api/v1/customers/1
    @GetMapping("/{id}")
    public ResponseEntity<CustomerCompany> getCustomerById(@PathVariable Long id) {
        try {
            CustomerCompany customer = customerCompanyService.findCustomerById(id);
            return new ResponseEntity<>(customer, HttpStatus.OK);
        } catch (RuntimeException e) {
            // Kayıt bulunamazsa 404 Not Found döndür
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    // PUT Uç Noktası: Müşteri şirket kaydını güncelleme
    // Örn: PUT /api/v1/customers/1
    @PutMapping("/{id}")
    public ResponseEntity<CustomerCompany> updateCustomer(@PathVariable Long id, @RequestBody CustomerCompany customer) {
        try {
            customer.setId(id);
            CustomerCompany updatedCustomer = customerCompanyService.saveOrUpdateCustomer(customer);
            return new ResponseEntity<>(updatedCustomer, HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    // DELETE Uç Noktası: Müşteri şirket kaydını silme
    // Örn: DELETE /api/v1/customers/1
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCustomer(@PathVariable Long id) {
        try {
            customerCompanyService.deleteCustomer(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}