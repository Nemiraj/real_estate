import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api'; 
import { 
  Bed, Bath, Square, MapPin, Phone, Mail, Car, ArrowLeft, 
  Compass, Layers, Calendar, ClipboardList, Info, BookOpen, Map as MapIcon
} from 'lucide-react';
import HomePlaceholder from '../assets/home-placeholder.png';

const BACKEND_URL = 'https://treksbeproperties.com/api/';

const PropertyDetail = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null); 
  
  const [enquiryForm, setEnquiryForm] = useState({
    name: '', email: '', phone: '', message: ''
  });
  const [submitStatus, setSubmitStatus] = useState(null);

  useEffect(() => {
    loadProperty();
    window.scrollTo(0, 0);
  }, [id]);

  const loadProperty = async () => {
    try {
      setLoading(true);
      const data = await api.getPropertyById(id);
      setProperty(data);
    } catch (error) {
      console.error('Error loading property:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createEnquiry({ property_id: parseInt(id), ...enquiryForm });
      setSubmitStatus('success');
      setEnquiryForm({ name: '', email: '', phone: '', message: '' });
      setTimeout(() => setSubmitStatus(null), 3000);
    } catch (error) {
      setSubmitStatus('error');
      setTimeout(() => setSubmitStatus(null), 3000);
    }
  };

  /* ================= HELPERS ================= */

  const formatPrice = (price) => {
    if (!price) return '₹0';
    const numPrice = Number(price);
    if (numPrice >= 10000000) return `₹${(numPrice / 10000000).toFixed(2)} Cr`;
    if (numPrice >= 100000) return `₹${(numPrice / 100000).toFixed(2)} L`;
    return `₹${numPrice.toLocaleString()}`;
  };

  const formatList = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [parsed];
      } catch (e) {
        if (data.includes(',')) return data.split(',').map(item => item.trim()).filter(Boolean);
        return [data];
      }
    }
    return [];
  };

  const getImageUrl = (imageName) => {
    if (!imageName) return HomePlaceholder;
    if (imageName.startsWith('http') || imageName.startsWith('data:')) return imageName;
    return `${BACKEND_URL}uploads/${imageName}`;
  };

  // ✅ NEW: Map URL Generator
  const getMapUrl = () => {
    if (!property) return null;
    const query = `${property.address}, ${property.city}, ${property.state}`.trim();
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#0052A1] border-t-transparent"></div>
    </div>
  );

  if (!property) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <h2 className="text-3xl font-bold text-gray-900 mb-4">Property not found</h2>
      <Link to="/properties" className="text-[#0052A1] hover:underline">Return to Properties</Link>
    </div>
  );

  const images = formatList(property.images);
  const features = formatList(property.features);
  const mainImage = selectedImage || (images.length > 0 ? images[0] : null);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link to="/properties" className="inline-flex items-center gap-2 text-gray-600 hover:text-[#0052A1] mb-6 font-medium">
          <ArrowLeft size={20} /> Back to Properties
        </Link>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          
          {/* IMAGE SECTION */}
          <div className="relative">
            <div className="h-[400px] md:h-[550px] bg-gray-200">
              <img src={getImageUrl(mainImage)} alt={property.title} className="w-full h-full object-cover" />
            </div>

            <div className="absolute top-6 left-6 flex gap-2">
              <span className={`px-4 py-2 rounded-lg text-sm font-bold text-white shadow-lg ${property.status === 'sale' ? 'bg-blue-600' : 'bg-green-600'}`}>
                {property.status === 'sale' ? 'For Sale' : 'For Rent'}
              </span>
              <span className="px-4 py-2 rounded-lg text-sm font-bold bg-white text-gray-800 shadow-lg capitalize">
                {property.type}
              </span>
            </div>

            {images.length > 1 && (
              <div className="absolute bottom-4 left-4 right-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {images.map((img, idx) => (
                  <button key={idx} onClick={() => setSelectedImage(img)} className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${mainImage === img ? 'border-[#0052A1] scale-105' : 'border-white opacity-80'}`}>
                    <img src={getImageUrl(img)} alt="thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8">
            <div className="lg:col-span-2 space-y-8">
              
              {/* HEADER INFO */}
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{property.title}</h1>
                <div className="flex items-center text-gray-600 text-lg">
                  <MapPin className="w-5 h-5 mr-2 text-[#0052A1]" />
                  {property.address}, {property.city}, {property.state}
                </div>
              </div>

              {/* PRICE & RATE */}
              <div className="flex flex-wrap items-center gap-6 bg-blue-50/50 p-6 rounded-xl border border-blue-100">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Total Price</p>
                  <div className="text-4xl font-bold text-[#0052A1]">
                    {formatPrice(property.price)}
                    {property.status === 'rent' && <span className="text-xl text-gray-600 font-normal">/mo</span>}
                  </div>
                </div>
                {property.price_per_sqft > 0 && (
                  <div className="border-l border-blue-200 pl-6">
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Price per Sq.Ft</p>
                    <div className="text-xl font-semibold text-gray-700">₹{property.price_per_sqft}</div>
                  </div>
                )}
              </div>

              {/* QUICK STATS GRID */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-3">
                  <Bed className="text-[#0052A1]" size={24} />
                  <div><div className="font-bold">{property.bedrooms || 0}</div><div className="text-xs text-gray-500 uppercase">Bedrooms</div></div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-3">
                  <Bath className="text-[#0052A1]" size={24} />
                  <div><div className="font-bold">{property.bathrooms || 0}</div><div className="text-xs text-gray-500 uppercase">Bathrooms</div></div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-3">
                  <Info className="text-[#0052A1]" size={24} />
                  <div><div className="font-bold">{property.toilets || 0}</div><div className="text-xs text-gray-500 uppercase">Toilets</div></div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-3">
                  <BookOpen className="text-[#0052A1]" size={24} />
                  <div><div className="font-bold">{property.study_rooms || 0}</div><div className="text-xs text-gray-500 uppercase">Study Rooms</div></div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-3">
                  <Square className="text-[#0052A1]" size={24} />
                  <div><div className="font-bold">{property.area_sqft || 0}</div><div className="text-xs text-gray-500 uppercase">Sq Ft</div></div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-3">
                  <Car className="text-[#0052A1]" size={24} />
                  <div><div className="font-bold">{property.parking_spaces || 0}</div><div className="text-xs text-gray-500 uppercase">Parking</div></div>
                </div>
              </div>

              {/* KEY DETAILS TABLE */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 font-bold text-gray-700 flex items-center gap-2">
                  <ClipboardList size={18} /> Key Property Details
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="p-4 border-b md:border-r border-gray-100 flex justify-between">
                    <span className="text-gray-500 flex items-center gap-2"><Compass size={16}/> Facing</span>
                    <span className="font-medium text-gray-900">{property.facing || 'N/A'}</span>
                  </div>
                  <div className="p-4 border-b border-gray-100 flex justify-between">
                    <span className="text-gray-500 flex items-center gap-2"><Compass size={16}/> Balcony Facing</span>
                    <span className="font-medium text-gray-900">{property.balcony_facing || 'N/A'}</span>
                  </div>
                  <div className="p-4 border-b md:border-r border-gray-100 flex justify-between">
                    <span className="text-gray-500 flex items-center gap-2"><Layers size={16}/> Floor Number</span>
                    <span className="font-medium text-gray-900">{property.floor_number || 'G'}</span>
                  </div>
                  <div className="p-4 border-b border-gray-100 flex justify-between">
                    <span className="text-gray-500 flex items-center gap-2"><Calendar size={16}/> Year Built</span>
                    <span className="font-medium text-gray-900">{property.year_built || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* DESCRIPTION */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4 border-l-4 border-[#0052A1] pl-3">Description</h3>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{property.description}</p>
              </div>

              {/* FEATURES */}
              {features.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4 border-l-4 border-[#0052A1] pl-3">Amenities</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {features.map((f, i) => (
                      <div key={i} className="flex items-center p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                        <span className="text-gray-700 text-sm font-medium">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ✅ NEW: LOCATION & MAP SECTION */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4 border-l-4 border-[#0052A1] pl-3">Location & Neighborhood</h3>
                <div className="bg-white p-5 rounded-xl border border-gray-200 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-50 p-2 rounded-lg">
                      <MapPin className="text-[#0052A1]" size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{property.address}</p>
                      <p className="text-gray-600">{property.city}, {property.state} {property.zip_code}</p>
                    </div>
                  </div>
                  
                  <div className="w-full h-[350px] rounded-xl overflow-hidden border border-gray-100 shadow-inner bg-gray-100">
                    <iframe
                      title="Property Location"
                      width="100%"
                      height="100%"
                      src={getMapUrl()}
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                    ></iframe>
                  </div>
                </div>
              </div>

            </div>

            {/* SIDEBAR: AGENT & FORM */}
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-xl border-2 border-gray-100 shadow-lg sticky top-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Inquiry About Property</h3>

                {property.agent_name && (
                  <div className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <div className="font-bold text-gray-900">{property.agent_name}</div>
                    <p className="text-xs text-blue-600 font-bold uppercase mb-3">Listing Agent</p>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2"><Phone size={14}/> {property.agent_phone}</div>
                      <div className="flex items-center gap-2 truncate"><Mail size={14}/> {property.agent_email}</div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleEnquirySubmit} className="space-y-4">
                  <input type="text" placeholder="Your Name" required className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#0052A1]" value={enquiryForm.name} onChange={(e) => setEnquiryForm({...enquiryForm, name: e.target.value})} />
                  <input type="email" placeholder="Email" required className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#0052A1]" value={enquiryForm.email} onChange={(e) => setEnquiryForm({...enquiryForm, email: e.target.value})} />
                  <input type="tel" placeholder="Phone" className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#0052A1]" value={enquiryForm.phone} onChange={(e) => setEnquiryForm({...enquiryForm, phone: e.target.value})} />
                  <textarea placeholder="Message..." rows="4" className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#0052A1] resize-none" value={enquiryForm.message} onChange={(e) => setEnquiryForm({...enquiryForm, message: e.target.value})} />
                  <button type="submit" className="w-full bg-[#0052A1] text-white py-4 rounded-lg font-bold hover:bg-blue-800 transition shadow-md">Send Enquiry</button>
                  {submitStatus === 'success' && <div className="text-center text-green-600 font-medium mt-2">Message sent successfully!</div>}
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;