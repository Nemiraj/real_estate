import { useState } from 'react';
import { 
  Home, MapPin, DollarSign, Layout, 
  User, Upload, X, CheckCircle, AlertCircle, 
  IndianRupee
} from 'lucide-react';
import './PostProperty.css';

const PostProperty = () => {
  const [formData, setFormData] = useState({
    title: '', description: '', type: '', status: '', price: '',
    address: '', city: '', state: '', zip_code: '',
    bedrooms: '', bathrooms: '', area_sqft: '', year_built: '', parking_spaces: '',
    features: '',
    agent_name: '', agent_email: '', agent_phone: ''
  });

  const [base64Images, setBase64Images] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = async (e) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const promises = files.map(file => convertToBase64(file));
      const converted = await Promise.all(promises);
      setBase64Images(prev => [...prev, ...converted]);
    }
  };

  const removeImage = (index) => {
    setBase64Images(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        area_sqft: Number(formData.area_sqft),
        year_built: Number(formData.year_built),
        parking_spaces: Number(formData.parking_spaces),
        features: formData.features.split(',').map(f => f.trim()).filter(f => f !== ''),
        images: base64Images 
      };

      const response = await fetch('http://localhost:5000/api/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to submit');
      }

      setStatus({ type: 'success', message: 'Property listed successfully!' });
      setFormData({
        title: '', description: '', type: '', status: '', price: '',
        address: '', city: '', state: '', zip_code: '',
        bedrooms: '', bathrooms: '', area_sqft: '', year_built: '', parking_spaces: '',
        features: '', agent_name: '', agent_email: '', agent_phone: ''
      });
      setBase64Images([]);
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pp-wrapper">
      <div className="pp-container">
        <div className="pp-header">
          <h2>List Your Property</h2>
          <p>Fill in the details to publish your real estate listing.</p>
        </div>
        
        {status.message && (
          <div className={`pp-alert ${status.type}`}>
            {status.type === 'success' ? <CheckCircle size={20}/> : <AlertCircle size={20}/>}
            <span>{status.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="pp-form">
          
          {/* Section: Basic Info */}
          <div className="pp-card">
            <div className="pp-card-header">
              <Home className="pp-icon" />
              <h3>Basic Information</h3>
            </div>
            <div className="pp-grid">
              <div className="pp-field full-width">
                <label>Property Title</label>
                <input name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Luxury Villa in Beverly Hills" required />
              </div>
              <div className="pp-field full-width">
                <label>Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Describe the property..." required rows="4" />
              </div>
              <div className="pp-field">
                <label>Type</label>
                <select name="type" value={formData.type} onChange={handleChange} required>
                  <option value="">Select Type</option>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="condo">Condo</option>
                </select>
              </div>
              <div className="pp-field">
                <label>Status</label>
                <select name="status" value={formData.status} onChange={handleChange} required>
                  <option value="">Select Status</option>
                  <option value="sale">For Sale</option>
                  <option value="rent">For Rent</option>
                </select>
              </div>
              <div className="pp-field full-width">
                <label>Price</label>
                <div className="input-with-icon">
                  <IndianRupee size={16} />
                  <input type="number" name="price" value={formData.price} onChange={handleChange} placeholder="0.00" required />
                </div>
              </div>
            </div>
          </div>

          {/* Section: Location */}
          <div className="pp-card">
            <div className="pp-card-header">
              <MapPin className="pp-icon" />
              <h3>Location</h3>
            </div>
            <div className="pp-grid">
              <div className="pp-field full-width">
                <label>Address</label>
                <input name="address" value={formData.address} onChange={handleChange} placeholder="Street Address" required />
              </div>
              <div className="pp-field">
                <label>City</label>
                <input name="city" value={formData.city} onChange={handleChange} placeholder="City" required />
              </div>
              <div className="pp-field">
                <label>State</label>
                <input name="state" value={formData.state} onChange={handleChange} placeholder="State" />
              </div>
              <div className="pp-field">
                <label>Zip Code</label>
                <input name="zip_code" value={formData.zip_code} onChange={handleChange} placeholder="Zip Code" />
              </div>
            </div>
          </div>

          {/* Section: Details */}
          <div className="pp-card">
            <div className="pp-card-header">
              <Layout className="pp-icon" />
              <h3>Property Details</h3>
            </div>
            <div className="pp-grid-mini">
              <div className="pp-field">
                <label>Beds</label>
                <input type="number" name="bedrooms" value={formData.bedrooms} onChange={handleChange} />
              </div>
              <div className="pp-field">
                <label>Baths</label>
                <input type="number" name="bathrooms" value={formData.bathrooms} onChange={handleChange} />
              </div>
              <div className="pp-field">
                <label>Area (sqft)</label>
                <input type="number" name="area_sqft" value={formData.area_sqft} onChange={handleChange} />
              </div>
              <div className="pp-field">
                <label>Year</label>
                <input type="number" name="year_built" value={formData.year_built} onChange={handleChange} />
              </div>
              <div className="pp-field">
                <label>Parking</label>
                <input type="number" name="parking_spaces" value={formData.parking_spaces} onChange={handleChange} />
              </div>
            </div>
            <div className="pp-field full-width mt-4">
              <label>Features</label>
              <input name="features" value={formData.features} onChange={handleChange} placeholder="e.g. Pool, Gym, Fireplace (comma separated)" />
            </div>
          </div>

          {/* Section: Images */}
          <div className="pp-card">
            <div className="pp-card-header">
              <Upload className="pp-icon" />
              <h3>Gallery</h3>
            </div>
            
            <div className="pp-upload-area">
              <input type="file" id="file-upload" multiple accept="image/*" onChange={handleImageChange} className="pp-file-input" />
              <label htmlFor="file-upload" className="pp-upload-label">
                <Upload size={32} />
                <span>Click to upload images</span>
                <small>JPG, PNG supported</small>
              </label>
            </div>

            {base64Images.length > 0 && (
              <div className="pp-gallery-grid">
                {base64Images.map((img, idx) => (
                  <div key={idx} className="pp-img-wrapper">
                    <img src={img} alt="preview" />
                    <button type="button" onClick={() => removeImage(idx)} className="pp-remove-btn">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: Agent */}
          <div className="pp-card">
            <div className="pp-card-header">
              <User className="pp-icon" />
              <h3>Contact Info</h3>
            </div>
            <div className="pp-grid">
              <div className="pp-field">
                <label>Agent Name</label>
                <input name="agent_name" value={formData.agent_name} onChange={handleChange} />
              </div>
              <div className="pp-field">
                <label>Email</label>
                <input type="email" name="agent_email" value={formData.agent_email} onChange={handleChange} />
              </div>
              <div className="pp-field">
                <label>Phone</label>
                <input type="tel" name="agent_phone" value={formData.agent_phone} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="pp-footer">
            <button type="submit" className="pp-submit-btn" disabled={loading}>
              {loading ? 'Publishing...' : 'Submit Property Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostProperty;