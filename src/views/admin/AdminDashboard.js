import React from 'react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <div className="row">
        <div className="col-md-3">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Total Sales</h5>
              <p className="card-text">$12,345</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <Link to="/admin/orders" className="text-decoration-none">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Orders</h5>
                <p className="card-text">123</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-3">
          <Link to="/admin/products" className="text-decoration-none">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Products</h5>
                <p className="card-text">45</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-3">
          <Link to="/admin/users" className="text-decoration-none">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Users</h5>
                <p className="card-text">67</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
      <div className="mt-4">
        <h3>Quick Actions</h3>
        <div className="d-flex gap-2">
          <Link to="/admin/products" className="btn btn-primary">Manage Products</Link>
          <Link to="/admin/categories" className="btn btn-secondary">Manage Categories</Link>
          <Link to="/admin/orders" className="btn btn-success">Manage Orders</Link>
          <Link to="/admin/users" className="btn btn-info">Manage Clients</Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;