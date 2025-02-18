import React, { useState, useEffect } from 'react';
import './CSS/MyOrders.css'; // Ensure CSS file is linked
import packageOrderImage from '../Components/Assets/package_order.svg'; // Import the local image

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                console.log("Fetching orders...");
                const response = await fetch('http://localhost:3000/myorders', {
                    method: 'GET',
                    headers: {
                        'auth-token': localStorage.getItem('auth-token'),
                    },
                });
                
                console.log("Response status:", response.status);
                
                if (response.status === 401) {
                    console.warn("Session expired. Trying to refresh token...");
                    
                    const refreshResponse = await fetch('http://localhost:3000/refresh-token', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            refreshToken: localStorage.getItem('refresh-token'),
                        }),
                    });
        
                    const refreshData = await refreshResponse.json();
                    console.log("Refresh response:", refreshData);
                    
                    if (refreshResponse.ok) {
                        localStorage.setItem('auth-token', refreshData.accessToken);
                        return fetchOrders(); // Retry fetching orders with new token
                    } else {
                        console.warn("Refresh token invalid. Logging out...");
                        localStorage.removeItem('auth-token');
                        localStorage.removeItem('refresh-token');
                        window.location.href = '/login';
                    }
                    return;
                }
        
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
        
                const data = await response.json();
                console.log("Fetched Orders:", data);
        
                const sortedOrders = data.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
                setOrders(sortedOrders || []);
            } catch (error) {
                console.error('Error fetching orders:', error);
            } finally {
                setLoading(false);
            }
        };        

        fetchOrders();
        const interval = setInterval(fetchOrders, 500); // Fetch every 0.5 seconds

        return () => clearInterval(interval); // Cleanup on unmount
    }, []);
    
    return (
        <div className="my-orders-container">
            <h2>My Orders</h2>
            {loading ? (
                <p>Loading orders...</p>
            ) : orders.length === 0 ? (
                <p>No orders found.</p>
            ) : (
                <div>
                    {orders.map((order) => (
                        <div key={order._id} className="order-card">
                            <div className="order-header">
                                <h3>Order ID: {order.orderId || 'N/A'}</h3><br></br>
                                <h3>Order Date: {new Date(order.orderDate).toLocaleString()}</h3><br></br>
                                <p><strong>Estimated Delivery:</strong> {order.estimatedDelivery || '5-7 business days'}</p>
                                <p><strong>Status:</strong>
                                    <span className={`order-status status-${order.status?.toLowerCase() || 'pending'}`}>
                                        {order.status || 'Pending'}
                                    </span>
                                </p>
                                {order.paymentDate && (
                                    <p><strong>Payment Date:</strong> {new Date(order.paymentDate).toLocaleString()}</p>
                                )}
                                <p><strong>Total Cost:</strong> ₹{order.totalCost}</p>
                            </div>

                            <h4>Delivery Information</h4><br></br>
                            <p><strong>Name:</strong> {order.deliveryInfo?.firstName || ''} {order.deliveryInfo?.lastName || ''}</p>
                            <p><strong>Email:</strong> {order.deliveryInfo?.email || 'N/A'}</p>
                            <p><strong>Phone:</strong> {order.deliveryInfo?.phone || 'N/A'}</p>
                            <p><strong>Address:</strong> {order.deliveryInfo?.address || ''}, {order.deliveryInfo?.city || ''}, {order.deliveryInfo?.postalCode || ''}</p>
                            <h4>Items Ordered:</h4>
                            <div className="order-items-container">
                                <div className="order-items">
                                    {(Array.isArray(order.items) ? order.items : []).map((item, index) => (
                                        <div key={index} className="order-item">
                                            <img 
                                                src={item.image ? `http://localhost:3000/images/${item.image}` : packageOrderImage}  
                                                onError={(e) => e.target.src = packageOrderImage}  
                                                alt={item.name || 'Product Image'}  
                                                className="order-item-image"  
                                            />

                                            <div className="order-item-details">
                                                <h5>{item.name}</h5>
                                                <p><strong>Product ID:</strong> {item.productId || 'N/A'}</p>
                                                <p><strong>Quantity:</strong> {item.quantity || 1}</p>
                                                <p><strong>Size:</strong> {item.sizeOrAge || 'N/A'}</p>
                                                <p><strong>Payment ID:</strong> {order.paymentId || 'Unpaid'}</p>
                                                <p><strong>Payment Status: </strong>
                                                    <span className={order.paymentId ? 'paid' : 'unpaid'}>
                                                        {order.paymentId ? 'Paid' : 'Unpaid'}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyOrders;
