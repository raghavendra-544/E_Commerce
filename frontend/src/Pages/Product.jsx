
import React, { useContext, useEffect, useRef } from 'react';
import { ShopContext } from '../Context/ShopContext';
import { useParams } from 'react-router-dom';
import Breadcrum from '../Components/Breadcrums/Breadcrum';
import ProductDisplay from '../Components/ProductDisplay/ProductDisplay';
import DescriptionBox from '../Components/DescriptionBox/DescriptionBox';
import RelatedProducts from '../Components/RelatedProducts/RelatedProducts';
import BACKEND_URL from '../Components/config';
import './CSS/Products.css';

const Product = () => {
    const { all_product } = useContext(ShopContext);
    const { productId } = useParams();

    const product = all_product &&
        all_product.find((e) => e && e.id === Number(productId));

    const trackedViews = useRef(new Set());

    useEffect(() => {
        const trackProductView = async () => {
            const token = localStorage.getItem('auth-token');

            if (!token || !product) return;

            const currentProductId = Number(product.id);

            if (trackedViews.current.has(currentProductId)) return;

            trackedViews.current.add(currentProductId);

            try {
                const response = await fetch(`${BACKEND_URL}/ai/activity`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'auth-token': token
                    },
                    body: JSON.stringify({
                        productId: currentProductId,
                        event: 'view'
                    })
                });

                if (!response.ok) {
                    trackedViews.current.delete(currentProductId);
                    console.error('Product view tracking failed:', response.status);
                }
            } catch (error) {
                trackedViews.current.delete(currentProductId);
                console.error('Product view tracking error:', error);
            }
        };

        trackProductView();
    }, [product, productId]);

    return (
        <div>
            <Breadcrum product={product} />
            <ProductDisplay product={product} />
            <DescriptionBox />
            <RelatedProducts />
        </div>
    );
};

export default Product;
