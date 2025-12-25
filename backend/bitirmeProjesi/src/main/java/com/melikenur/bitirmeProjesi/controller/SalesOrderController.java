package com.melikenur.bitirmeProjesi.controller;

import com.melikenur.bitirmeProjesi.dto.CompanyOrdersDTO;
import com.melikenur.bitirmeProjesi.dto.CompanyTotalDTO;
import com.melikenur.bitirmeProjesi.dto.CreateOrderRequest;
import com.melikenur.bitirmeProjesi.dto.ProductTotalDTO;
import com.melikenur.bitirmeProjesi.dto.SalesSummaryDTO;
import com.melikenur.bitirmeProjesi.entity.SalesOrder;
import com.melikenur.bitirmeProjesi.service.SalesOrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
public class SalesOrderController {

    private final SalesOrderService salesOrderService;

    public SalesOrderController(SalesOrderService salesOrderService) {
        this.salesOrderService = salesOrderService;
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody CreateOrderRequest request) {
        try {
            SalesOrder order = salesOrderService.createOrder(
                    request.getCustomerName(),
                    request.getOrderDate(),
                    request.getItems(),
                    request.getImageFileNames()
            );
            return new ResponseEntity<>(order.getId(), HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            return new ResponseEntity<>("Sipariş oluşturulamadı.", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/by-company")
    public ResponseEntity<List<CompanyOrdersDTO>> getOrdersGroupedByCompany() {
        List<CompanyOrdersDTO> grouped = salesOrderService.getOrdersGroupedByCompany();
        return new ResponseEntity<>(grouped, HttpStatus.OK);
    }

    @GetMapping("/product-totals")
    public ResponseEntity<List<ProductTotalDTO>> getProductTotalsByDateRange(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        try {
            List<ProductTotalDTO> totals = salesOrderService.getProductTotalsByDateRange(startDate, endDate);
            return new ResponseEntity<>(totals, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/company-totals")
    public ResponseEntity<List<CompanyTotalDTO>> getCompanyTotalsByDateRange(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        try {
            List<CompanyTotalDTO> totals = salesOrderService.getCompanyTotalsByDateRange(startDate, endDate);
            return new ResponseEntity<>(totals, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/sales-summary")
    public ResponseEntity<SalesSummaryDTO> getSalesSummaryByDateRange(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        try {
            SalesSummaryDTO summary = salesOrderService.getSalesSummaryByDateRange(startDate, endDate);
            return new ResponseEntity<>(summary, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }
}
