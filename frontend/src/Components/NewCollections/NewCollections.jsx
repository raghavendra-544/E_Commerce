import React, { useEffect, useState } from 'react';
import './NewCollections.css';
import Item from '../Item/Item';
import BACKEND_URL from '../config';

const NewCollections = () => {
    const [new_collection, setNew_collection] = useState([]);

    useEffect(() => {
        const fetchCollections = async () => {
            try {
                const response = await fetch(`${BACKEND_URL}/newcollections`);

                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }

                const data = await response.json();

                console.log('New Collections API Response:', data);
                console.log('Is Array:', Array.isArray(data));

                if (!Array.isArray(data)) {
                    console.error(
                        'Expected an array from /newcollections, received:',
                        data
                    );
                    setNew_collection([]);
                    return;
                }

                const sortedData = [...data].sort(
                    (a, b) => new Date(b.date) - new Date(a.date)
                );

                setNew_collection(sortedData);

            } catch (error) {
                console.error('Error fetching new collections:', error);
                setNew_collection([]);
            }
        };

        fetchCollections();
    }, []);

    return (
        <div className="new-collections">
            <h1>LATEST COLLECTIONS</h1>
            <hr />

            <div className="collections">
                {new_collection.map((item, i) => (
                    <Item
                        key={item.id || i}
                        id={item.id}
                        name={item.name}
                        image={item.image}
                        new_price={item.new_price}
                        old_price={item.old_price}
                    />
                ))}
            </div>
        </div>
    );
};

export default NewCollections;