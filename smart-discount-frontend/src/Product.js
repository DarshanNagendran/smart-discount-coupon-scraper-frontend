import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useEffect, useState } from "react";
import api from "./api";
import { Container, Row, Col, Card, Form, Alert } from "react-bootstrap";

const Product = () => {
  const [products, setProducts] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [filters, setFilters] = useState({
    category: "All",
    min_price: "",
    max_price: "",
    sort_by: "None"
  });
  const [countdown, setCountdown] = useState("");

  const [bestProduct, setBestProduct] = useState(null);

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      const diff = midnight - now;

      if (diff <= 0) {
        refreshProducts();
      }

      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setCountdown(`${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`);
    };

    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");
      setCategoryList(["All", ...response.data]);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };

  const refreshProducts = async () => {
    try {
      await api.get("/refresh");
      fetchProducts();
    } catch (err) {
      console.error("Failed to refresh products", err);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await api.get("/products", {
        params: filters
      });
      setProducts(response.data);

      if (response.data.length > 0) {
        const best = response.data.reduce((prev, curr) =>
          curr.final_price < prev.final_price ? curr : prev
        );
        setBestProduct(best);
      } else {
        setBestProduct(null);
      }

    } catch (err) {
      console.error("Failed to fetch products", err);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <Container className="mt-4">

      <Alert variant="info">
        ⏳ Time left until automatic refresh at midnight: <strong>{countdown}</strong>
      </Alert>

      {/* Filters */}
      <Row className="mb-4">
        <Col md={3}>
          <Form.Select name="category" value={filters.category} onChange={handleChange}>
            {categoryList.map((cat, idx) => (
              <option key={idx} value={cat}>{cat}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Control
            type="number"
            placeholder="Min Price"
            name="min_price"
            value={filters.min_price}
            onChange={handleChange}
          />
        </Col>
        <Col md={2}>
          <Form.Control
            type="number"
            placeholder="Max Price"
            name="max_price"
            value={filters.max_price}
            onChange={handleChange}
          />
        </Col>
        <Col md={3}>
          <Form.Select name="sort_by" value={filters.sort_by} onChange={handleChange}>
            <option value="None">Sort By</option>
            <option value="Price ↑">Price Low to High</option>
            <option value="Price ↓">Price High to Low</option>
            <option value="Final Price ↑">Final Price Low to High</option>
            <option value="Final Price ↓">Final Price High to Low</option>
            <option value="Discount ↑">Discount Low to High</option>
            <option value="Discount ↓">Discount High to Low</option>
          </Form.Select>
        </Col>
      </Row>

      {/* Product List */}
      <Row>
        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          products.map((product, index) => (
            <Col md={4} className="mb-4" key={index}>
              <Card>
                <Card.Body>
                  <Card.Title>{product.name}</Card.Title>
                  <Card.Subtitle className="mb-2 text-muted">
                    {product.discount} | ₹{product.final_price}
                  </Card.Subtitle>
                  <Card.Text>{product.description}</Card.Text>
                  <Card.Text><strong>Coupon:</strong> {product.coupon}</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>

      {/* Best Product Highlight */}
      {bestProduct && (
        <>
          <hr className="my-4" />
          <h4 className="text-success mb-3">💸 Most Cost-Efficient Deal</h4>
          <Row>
            <Col md={12}>
              <Card bg="light" border="success">
                <Card.Body>
                  <Card.Title>{bestProduct.name}</Card.Title>
                  <Card.Subtitle className="mb-2 text-muted">
                    Best Final Price: ₹{bestProduct.final_price} ({bestProduct.discount})
                  </Card.Subtitle>
                  <Card.Text>{bestProduct.description}</Card.Text>
                  <Card.Text><strong>Coupon:</strong> {bestProduct.coupon}</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </Container>
  );
};

export default Product;
