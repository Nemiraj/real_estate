import React, { useState } from 'react';
import { 
  Home, MapPin, Layout, Upload, X, CheckCircle, AlertCircle, 
  IndianRupee, Bed, Bath, Maximize, Navigation, Car, Crosshair, 
  Map as MapIcon, Activity, AlignLeft, Tag, Building2, User, 
  Phone, Mail, Compass, Layers, Calendar, ClipboardList, Eye, Check, Info
} from 'lucide-react';
import './PostProperty.css';

const PostProperty = () => {
  const [formData, setFormData] = useState({
    title: '', description: '', type: 'apartment', status: 'sale', price: '',
    address: '', city: '', state: '', zip_code: '', country: 'India',
    bedrooms: '', bathrooms: '', toilets: '', study_rooms: '',
    area_sqft: '', price_per_sqft: '', floor_number: '',
    year_built: new Date().getFullYear(), parking_spaces: '', 
    facing: '', balcony_facing: '',
    features: '', agent_name: '', agent_email: '', agent_phone: ''
  });

  const [base64Images, setBase64Images] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false); 
  const [status, setFormStatus] = useState({ type: '', message: '' });
  const [showPreview, setShowPreview] = useState(false);

  const getMapUrl = (data = formData) => {
    const query = `${data.address} ${data.city} ${data.state}`.trim();
    if (!query) return null;
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
        const data = await res.json();
        const addr = data.address;
        setFormData(prev => ({
          ...prev,
          address: addr.road || addr.suburb || '',
          city: addr.city || addr.town || '',
          state: addr.state || '',
          zip_code: addr.postcode || '',
        }));
      } catch (err) { console.error(err); } 
      finally { setLocating(false); }
    }, () => setLocating(false));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      if (name === 'price' || name === 'area_sqft') {
        const p = name === 'price' ? value : prev.price;
        const a = name === 'area_sqft' ? value : prev.area_sqft;
        if (p && a && a > 0) newData.price_per_sqft = (p / a).toFixed(2);
      }
      return newData;
    });
  };

  // Image Handlers
  const processFiles = async (files) => {
    const promises = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
      });
    });
    const converted = await Promise.all(promises);
    setBase64Images(prev => [...prev, ...converted]);
  };

  const handleImageChange = (e) => {
    if (e.target.files) processFiles(Array.from(e.target.files));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files) processFiles(Array.from(e.dataTransfer.files));
  };

  // Final API Submission
  const handleFinalSubmit = async () => {
    setLoading(true);
    setShowPreview(false);
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        area_sqft: parseFloat(formData.area_sqft) || 0,
        price_per_sqft: parseFloat(formData.price_per_sqft) || 0,
        bedrooms: parseInt(formData.bedrooms) || 0,
        bathrooms: parseFloat(formData.bathrooms) || 0,
        toilets: parseInt(formData.toilets) || 0,
        study_rooms: parseInt(formData.study_rooms) || 0,
        floor_number: parseInt(formData.floor_number) || 0,
        parking_spaces: parseInt(formData.parking_spaces) || 0,
        year_built: parseInt(formData.year_built) || 0,
        features: formData.features.split(',').map(f => f.trim()).filter(f => f !== ""), 
        images: base64Images 
      };

      const response = await fetch('https://treksbeproperties.com/api/properties.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Submission failed');

      setFormStatus({ type: 'success', message: 'Property published successfully!' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFormStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pp-wrapper">
      <div className="pp-container">
        <div className="pp-header">
          <div className="pp-icon-circle"><Home size={32} /></div>
          <h2>List Your Property</h2>
          <p>Fill out the details to reach potential buyers and tenants.</p>
        </div>

        {status.message && (
          <div className={`pp-alert ${status.type}`}>
            {status.type === 'success' ? <CheckCircle size={20}/> : <AlertCircle size={20}/>}
            <span>{status.message}</span>
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); setShowPreview(true); }} className="pp-form">
          
          {/* SECTION 1: BASIC INFO */}
          <section className="pp-section">
            <div className="pp-section-title"><Layout className="title-icon" /> <h3>Basic Details</h3></div>
            <div className="pp-grid">
              <div className="pp-input-group full-width"><Tag size={18} /><input name="title" placeholder="Property Title" value={formData.title} onChange={handleChange} required /></div>
              <div className="pp-input-group full-width"><AlignLeft size={18} /><textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} required /></div>
              <div className="pp-input-group">
                <Building2 size={18} />
                <select name="type" value={formData.type} onChange={handleChange}>
                  <option value="apartment">Apartment</option>
                  <option value="house">Independent House</option>
                  <option value="villa">Villa</option>
                  <option value="plot">Plot / Land</option>
                </select>
              </div>
              <div className="pp-input-group">
                <Activity size={18} />
                <select name="status" value={formData.status} onChange={handleChange}>
                  <option value="sale">For Sale</option>
                  <option value="rent">For Rent</option>
                </select>
              </div>
              <div className="pp-input-group"><IndianRupee size={18} /><input type="number" name="price" placeholder="Price" value={formData.price} onChange={handleChange} required /></div>
              <div className="pp-input-group"><Maximize size={18} /><input type="number" name="area_sqft" placeholder="Area (Sq. Ft.)" value={formData.area_sqft} onChange={handleChange} required /></div>
            </div>
          </section>

          {/* SECTION 2: LOCATION */}
          <section className="pp-section">
            <div className="pp-section-title justify-between">
              <div className="flex items-center gap-2"><MapPin size={20} /> <h3>Location</h3></div>
              <button type="button" onClick={handleDetectLocation} className="pp-detect-btn">
                <Crosshair size={14} className={locating ? 'animate-spin' : ''} /> {locating ? 'Locating...' : 'Auto-Detect'}
              </button>
            </div>
            <div className="pp-grid">
              <div className="pp-input-group full-width"><Navigation size={18} /><input name="address" placeholder="Address" value={formData.address} onChange={handleChange} required /></div>
              <div className="pp-input-group"><MapPin size={18} /><input name="city" placeholder="City" value={formData.city} onChange={handleChange} required /></div>
              <div className="pp-input-group"><Building2 size={18} /><input name="state" placeholder="State" value={formData.state} onChange={handleChange} /></div>
              <div className="pp-input-group"><MapIcon size={18} /><input name="zip_code" placeholder="Zip Code" value={formData.zip_code} onChange={handleChange} /></div>
            </div>
          </section>

          {/* SECTION 3: SPECIFICATIONS */}
          <section className="pp-section">
            <div className="pp-section-title"><ClipboardList className="title-icon" /> <h3>Detailed Specifications</h3></div>
            <div className="pp-grid">
              <div className="pp-input-group"><Bed size={18} /><input type="number" name="bedrooms" placeholder="Bedrooms" value={formData.bedrooms} onChange={handleChange} /></div>
              <div className="pp-input-group"><Bath size={18} /><input type="number" step="0.5" name="bathrooms" placeholder="Bathrooms" value={formData.bathrooms} onChange={handleChange} /></div>
              <div className="pp-input-group"><Info size={18} /><input type="number" name="toilets" placeholder="Toilets" value={formData.toilets} onChange={handleChange} /></div>
              <div className="pp-input-group"><Layers size={18} /><input type="number" name="floor_number" placeholder="Floor No" value={formData.floor_number} onChange={handleChange} /></div>
              <div className="pp-input-group"><Car size={18} /><input type="number" name="parking_spaces" placeholder="Parking" value={formData.parking_spaces} onChange={handleChange} /></div>
              <div className="pp-input-group"><Calendar size={18} /><input type="number" name="year_built" placeholder="Year Built" value={formData.year_built} onChange={handleChange} /></div>
              <div className="pp-input-group">
                <Compass size={18} />
                <select name="facing" value={formData.facing} onChange={handleChange}>
                  <option value="">Facing</option>
                  <option value="1">North</option><option value="East">East</option>
                  <option value="2">South</option><option value="West">West</option>
                </select>
              </div>
              <div className="pp-input-group full-width"><Tag size={18} /><input name="features" placeholder="Features (comma separated: Gym, Pool, etc.)" value={formData.features} onChange={handleChange} /></div>
            </div>
          </section>

          {/* SECTION 4: AGENT */}
          <section className="pp-section">
            <div className="pp-section-title"><User className="title-icon" /> <h3>Agent Information</h3></div>
            <div className="pp-grid">
              <div className="pp-input-group"><User size={18} /><input name="agent_name" placeholder="Name" value={formData.agent_name} onChange={handleChange} required /></div>
              <div className="pp-input-group"><Phone size={18} /><input name="agent_phone" placeholder="Phone" value={formData.agent_phone} onChange={handleChange} required /></div>
              <div className="pp-input-group full-width"><Mail size={18} /><input name="agent_email" placeholder="Email" value={formData.agent_email} onChange={handleChange} required /></div>
            </div>
          </section>

          {/* SECTION 5: PHOTOS (Modern Style) */}
          <section className="pp-section">
            <div className="pp-section-title"><Upload className="title-icon" /> <h3>Property Gallery</h3></div>
            <div className="pp-upload-container" onDrop={handleDrop} onDragOver={(e)=>e.preventDefault()}>
              <input type="file" id="file-up" multiple accept="image/*" onChange={handleImageChange} hidden />
              <label htmlFor="file-up" className="pp-upload-dropzone">
                <Upload size={32} />
                <p><strong>Click to upload</strong> or drag and drop images</p>
              </label>

              {base64Images.length > 0 && (
                <div className="pp-new-gallery-grid">
                  {base64Images.map((img, idx) => (
                    <div key={idx} className={`pp-image-card ${idx === 0 ? 'featured' : ''}`}>
                      <img src={img} alt="Property" />
                      <button type="button" onClick={() => setBase64Images(prev => prev.filter((_, i) => i !== idx))} className="image-delete-btn"><X size={14} /></button>
                      {idx === 0 && <span className="featured-badge">Cover</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <button type="submit" className="pp-submit-btn">Review & Post Property</button>
        </form>
      </div>

      {/* --- PREVIEW MODAL --- */}
      {showPreview && (
        <div className="pp-modal-overlay">
          <div className="pp-modal-content">
            <div className="pp-modal-header">
              <div className="flex items-center gap-2"><Eye className="text-blue-600" /> <h3>Review Listing Details</h3></div>
              <button onClick={() => setShowPreview(false)} className="close-x"><X /></button>
            </div>

            <div className="pp-modal-body">
              <div className="modal-main-grid">
                <div className="modal-card full">
                  <h4 className="preview-title">{formData.title}</h4>
                  <p className="preview-price">₹{formData.price} <span className="text-gray-400 font-normal">| {formData.type} for {formData.status}</span></p>
                </div>

                <div className="modal-card">
                  <h4><ClipboardList size={16}/> Specifications</h4>
                  <div className="mini-spec-grid">
                    <span><Bed size={14}/> {formData.bedrooms} Beds</span>
                    <span><Bath size={14}/> {formData.bathrooms} Baths</span>
                    <span><Maximize size={14}/> {formData.area_sqft} Sqft</span>
                    <span><Layers size={14}/> Floor {formData.floor_number}</span>
                    <span><Compass size={14}/> {formData.facing} Facing</span>
                    <span><Calendar size={14}/> {formData.year_built}</span>
                  </div>
                </div>

                <div className="modal-card">
                   <h4><User size={16}/> Agent</h4>
                   <p><strong>{formData.agent_name}</strong></p>
                   <p className="text-sm text-gray-500">{formData.agent_phone}</p>
                </div>

                <div className="modal-card full">
                  <h4><MapPin size={16}/> Location</h4>
                  <p className="text-sm">{formData.address}, {formData.city}, {formData.state}</p>
                  <iframe title="map" src={getMapUrl()} height="150" width="100%" className="mt-2 rounded-lg border-0"></iframe>
                </div>
              </div>
            </div>

            <div className="pp-modal-footer">
               <button className="modal-btn-edit" onClick={() => setShowPreview(false)}>Go Back & Edit</button>
               <button className="modal-btn-confirm" onClick={handleFinalSubmit} disabled={loading}>
                 {loading ? 'Publishing...' : 'Confirm & Publish Now'}
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostProperty;