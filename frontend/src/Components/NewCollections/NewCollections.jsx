import React, { useEffect, useState } from 'react';
import './NewCollections.css';
import Item from '../Item/Item';
import BACKEND_URL from '../config';

const NewCollections = () => {
  const [new_collection, setNew_collection] = useState([]);

  useEffect(() => {
    fetch(`${BACKEND_URL}/newcollections`)
      .then((response) => response.json())
      .then((data) => {
        // Assuming each item has a 'date' field. Sort by date descending
        const sortedData = data.sort((a, b) => new Date(b.date) - new Date(a.date));
        setNew_collection(sortedData);
      });
  }, []);

  return (
    <div className="new-collections">
      <h1>LATEST COLLECTIONS</h1>
      <hr />
      <div className="collections">
        {new_collection &&
          new_collection.map((item, i) => {
            return (
              <Item
                key={i}
                id={item.id}
                name={item.name}
                image={item.image}
                new_price={item.new_price}
                old_price={item.old_price}
              />
            );
          })}
      </div>
    </div>
  );
};

export default NewCollections;
