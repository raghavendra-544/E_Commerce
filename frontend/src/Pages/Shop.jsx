
import React from 'react';
import Hero from '../Components/Hero/Hero';
import { Popular } from '../Components/Popular/Popular';
import Offers from '../Components/Offers/Offers';
import NewCollections from '../Components/NewCollections/NewCollections';
import NewsLetter from './../Components/NewsLetter/NewsLetter';
import RecommendedProducts from '../Components/RecommendedProducts/RecommendedProducts';

const Shop = () => {
  return (
    <div>
      <Hero />
      <RecommendedProducts />
      <Popular />
      <Offers />
      <NewCollections />
      <NewsLetter />
    </div>
  );
};

export default Shop;
