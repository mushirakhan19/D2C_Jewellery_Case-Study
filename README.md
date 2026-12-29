Smart Wishlist Experience

A mobile-first jewellery shopping prototype designed to solve two common e-commerce problems: slow browsing experiences and unreliable wishlist functionality.

Wishora focuses on making product discovery faster, saving products reliably, and moving from wishlist to shopping bag with minimal friction.

Overview

Wishora is a V1 frontend prototype built to demonstrate how a better wishlist experience can improve shopping continuity and usability.

The project focuses on simplicity, performance, and functional interactions rather than unnecessary features.

Problem Statement

Customers often experience friction while shopping online:

Apps take too long to load.

Saved wishlist products disappear.

Product images fail to load.

Navigation feels slow or unresponsive.

Adding saved products to the cart takes unnecessary steps.

These issues interrupt the shopping journey and reduce customer confidence.

Proposed Solution

Wishora introduces a simple and reliable wishlist experience with:

Persistent wishlist functionality.

Instant save and remove actions.

Fast product browsing.

Product image loading with fallback handling.

Quick Add to Bag functionality.

Persistent shopping bag.

Responsive mobile-first interface.

V1 Features

Feature

Description

Home

Browse jewellery collections

Product Listing

View products with prices and images

Wishlist

Save and remove favourite products

Persistent Storage

Retain saved products using localStorage

Quick Add to Bag

Add wishlist products directly to cart

Shopping Bag

Manage quantities and calculate totals

Responsive UI

Mobile and desktop support

Tech Stack

React

TypeScript

HTML5

CSS3

localStorage

User Flow

User opens the Home screen.

Browses jewellery products.

Saves a favourite product using the heart icon.

Opens the Wishlist.

Views previously saved products.

Adds a product directly to the Shopping Bag.

Manages cart quantity and items.

Project Structure

wishora-wishlist-v1/
│
├── public/
│   └── assets/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── data/
│   ├── hooks/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
│
├── index.html
├── package.json
├── tsconfig.json
└── README.md

Note: The folder structure above is the intended organisation; adjust it to match the actual generated project.

Performance Focus

The prototype prioritises:

Lightweight components.

Responsive interactions.

Optimised image loading.

Lazy loading for product images.

Reduced unnecessary rendering.

Persistent client-side storage.

Future Scope

V2 – Enhanced Shopping Experience

Multiple wishlists.

Price-drop alerts.

Back-in-stock notifications.

Wishlist sharing.

V3 – Personalised Shopping

Personalised product recommendations.

Shopping behaviour insights.

Smarter product discovery.

Project Status

Version: V1
Type: Working frontend prototype
Focus: Wishlist reliability and shopping experience improvement.


Author

Created as a Product Management and frontend prototyping project.

Building a simpler, faster and more reliable shopping experience – one wishlist at a time.
