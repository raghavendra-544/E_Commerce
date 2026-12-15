
import React, { useState, useEffect } from 'react';
import './CSS/MyOrders.css';
import packageOrderImage from '../Components/Assets/package_order.svg';
import BACKEND_URL from '../Components/config';

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            console.log('Fetching orders...');

            const response = await fetch(`${BACKEND_URL}/myorders`, {
                method: 'GET',
                headers: {
                    'auth-token': localStorage.getItem('auth-token'),
                },
            });

            console.log('Response status:', response.status);

            if (response.status === 401) {
                console.warn('Session expired. Logging out...');
                localStorage.removeItem('auth-token');
                window.location.href = '/login';
                return;
            }

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();

            console.log('Fetched Orders:', data);
            console.log('Orders response is array:', Array.isArray(data));

            if (!Array.isArray(data)) {
                console.error(
                    'Expected an array from /myorders, received:',
                    data
                );

                setOrders([]);
                return;
            }

            const sortedOrders = [...data].sort(
                (a, b) =>
                    new Date(b.orderDate) - new Date(a.orderDate)
            );

            setOrders(sortedOrders);

        } catch (error) {
            console.error('Error fetching orders:', error);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();

        const intervalId = setInterval(fetchOrders, 500);

        return () => clearInterval(intervalId);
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
                                <h3>Order ID: {order.orderId || 'N/A'}</h3>
                                <br />

                                <h3>
                                    Order Date:{' '}
                                    {new Date(order.orderDate).toLocaleString()}
                                </h3>
                                <br />

                                <p>
                                    <strong>Estimated Delivery:</strong>{' '}
                                    {order.estimatedDelivery || '5-7 business days'}
                                </p>

                                <p>
                                    <strong>Status:</strong>
                                    <span className={`order-status status-${order.status?.toLowerCase() || 'pending'}`}>
                                        {order.status || 'Pending'}
                                    </span>
                                </p>

                                {order.paymentDate && (
                                    <p>
                                        <strong>Payment Date:</strong>{' '}
                                        {new Date(order.paymentDate).toLocaleString()}
                                    </p>
                                )}

                                <p>
                                    <strong>Total Cost:</strong> ₹{order.totalCost}
                                </p>
                            </div>

                            <h4>Delivery Information</h4>
                            <br />

                            <p>
                                <strong>Name:</strong>{' '}
                                {order.deliveryInfo?.firstName || ''}{' '}
                                {order.deliveryInfo?.lastName || ''}
                            </p>

                            <p>
                                <strong>Email:</strong>{' '}
                                {order.deliveryInfo?.email || 'N/A'}
                            </p>

                            <p>
                                <strong>Phone:</strong>{' '}
                                {order.deliveryInfo?.phone || 'N/A'}
                            </p>

                            <p>
                                <strong>Address:</strong>{' '}
                                {order.deliveryInfo?.address || ''},{' '}
                                {order.deliveryInfo?.city || ''},{' '}
                                {order.deliveryInfo?.postalCode || ''}
                            </p>

                            <h4>Items Ordered:</h4>

                            <div className="order-items-container">
                                <div className="order-items">

                                    {(Array.isArray(order.items) ? order.items : []).map(
                                        (item, index) => (
                                            <div key={index} className="order-item">

                                                <img
                                                    src={
                                                        item.image
                                                            ? `${BACKEND_URL}/images/${item.image}`
                                                            : packageOrderImage
                                                    }
                                                    onError={(e) => {
                                                        e.target.src = packageOrderImage;
                                                    }}
                                                    alt={item.name || 'Product Image'}
                                                    className="order-item-image"
                                                />

                                                <div className="order-item-details">
                                                    <h5>{item.name}</h5>

                                                    <p>
                                                        <strong>Product ID:</strong>{' '}
                                                        {item.itemId || 'N/A'}
                                                    </p>

                                                    <p>
                                                        <strong>Quantity:</strong>{' '}
                                                        {item.quantity || 1}
                                                    </p>

                                                    <p>
                                                        <strong>Size:</strong>{' '}
                                                        {item.sizeOrAge || 'N/A'}
                                                    </p>

                                                    <p>
                                                        <strong>Payment ID:</strong>{' '}
                                                        {order.paymentId || 'Unpaid'}
                                                    </p>

                                                    <p>
                                                        <strong>Payment Status:</strong>{' '}
                                                        <span className={order.paymentId ? 'paid' : 'unpaid'}>
                                                            {order.paymentId ? 'Paid' : 'Unpaid'}
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>
                                        )
                                    )}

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