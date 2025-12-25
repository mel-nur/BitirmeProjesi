package com.melikenur.bitirmeProjesi.service;

import com.melikenur.bitirmeProjesi.entity.CustomerCompany;
import com.melikenur.bitirmeProjesi.repository.CustomerCompanyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerCompanyService {

    @Autowired
    private CustomerCompanyRepository customerCompanyRepository;

    // CREATE / UPDATE
    public CustomerCompany saveOrUpdateCustomer(CustomerCompany customer) {
        return customerCompanyRepository.save(customer);
    }

    // READ: Tüm müşteri şirketleri listeleme
    public List<CustomerCompany> findAllCustomers() {
        return customerCompanyRepository.findAll();
    }

    // READ: ID ile müşteri şirketini getir
    public CustomerCompany findCustomerById(Long id) {
        return customerCompanyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Müşteri Şirket bulunamadı."));
    }

    // DELETE
    public void deleteCustomer(Long id) {
        customerCompanyRepository.deleteById(id);
    }
}
