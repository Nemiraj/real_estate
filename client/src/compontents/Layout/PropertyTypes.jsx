import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const PROPERTY_TYPES = [
  {
    id: 1,
    name: "Apartments",
    count: "5000+ Projects",
    img: "https://media.istockphoto.com/id/1165384568/photo/europe-modern-complex-of-residential-buildings.jpg?s=612x612&w=0&k=20&c=iW4NBiMPKEuvaA7h8wIsPHikhS64eR-5EVPfjQ9GPOA=",
    path: "/properties?type=apartment", // Already provided
    className: "lg:col-span-2 lg:row-span-2", // Takes up the whole left side
  },
  {
    id: 2,
    name: "Villas",
    count: "1000+ Projects",
    img: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80",
    path: "/properties?type=villa",
    className: "lg:col-span-2 lg:row-span-1", // Takes top right wide slot
  },
  {
    id: 3,
    name: "Plots",
    count: "1500+ Projects",
    img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80",
    path: "/properties?type=plot",
    className: "lg:col-span-1 lg:row-span-1", // Bottom right small
  },
  {
    id: 4,
    name: "Commercial",
    count: "50+ Projects",
    img: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80",
    path: "/properties?status=commercial-sale",
    className: "lg:col-span-1 lg:row-span-1", // Bottom right small
  },
];

const PropertyTypes = () => {
  return (
    <section className="py-16 bg-white" aria-labelledby="property-types-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-12 space-y-3">
          <h2
            id="property-types-heading"
            className="text-3xl md:text-4xl font-bold text-[#0052A1]"
          >
            Explore by Property Type
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto text-lg">
            Find your perfect match from our extensive range of premium listings.
          </p>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-4 h-auto lg:h-[600px]">
          {PROPERTY_TYPES.map((type) => (
            <PropertyCard key={type.id} data={type} />
          ))}
        </div>
      </div>
    </section>
  );
};

/* Reusable Card Component */
const PropertyCard = ({ data }) => {
  return (
    <Link
      to={data.path}
      className={`relative group overflow-hidden rounded-2xl cursor-pointer block ${data.className} min-h-[200px]`}
    >
      {/* Background Image with Zoom Effect */}
      <img
        src={data.img}
        alt={data.name}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-110"
      />

      {/* Dark Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-90" />

      {/* Content */}
      <div className="absolute inset-0 p-6 flex flex-col justify-end">
        <div className="transform transition-transform duration-300 translate-y-2 group-hover:translate-y-0">
          
          <div className="flex justify-between items-end">
            <div>
              <h3 className="text-white text-2xl font-bold tracking-wide">
                {data.name}
              </h3>
              <p className="text-gray-300 text-sm font-medium mt-1">
                {data.count}
              </p>
            </div>
            
            {/* Arrow Icon - Appears on Hover */}
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-full opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
              <ArrowUpRight className="text-white w-5 h-5" />
            </div>
          </div>

        </div>
      </div>
    </Link>
  );
};

export default PropertyTypes;