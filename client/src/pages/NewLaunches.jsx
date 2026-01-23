import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import NewLaunchCard from "../compontents/NewLaunchCard";
import { motion } from "framer-motion";
import { Rocket, RefreshCcw, AlertCircle, LayoutGrid } from "lucide-react";

const NewLaunches = () => {
  const [launches, setLaunches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await api.getNewLaunches();
      setLaunches(data);
    } catch (error) {
      console.error("Failed to load new launches:", error);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  // --- Animation Variants ---
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  // --- Skeleton Loader Component ---
  const SkeletonCard = () => (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
      <div className="h-64 bg-gray-200" />
      <div className="p-5 space-y-3">
        <div className="h-6 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/2" />
        <div className="flex gap-2 pt-2">
          <div className="h-8 bg-gray-200 rounded-full w-20" />
          <div className="h-8 bg-gray-200 rounded-full w-20" />
        </div>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
             
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">
                New Launch Projects
              </h1>
              <p className="text-gray-500 mt-2 max-w-2xl">
                Discover the latest premium developments and upcoming residential projects before they hit the general market.
              </p>
            </div>
            
            {/* Stats/Badge */}
            <div className="hidden lg:flex items-center gap-4 bg-blue-50 px-6 py-3 rounded-2xl border border-blue-100">
              <div className="text-center">
                <p className="text-xs text-blue-600 font-bold uppercase tracking-tight">Total Launches</p>
                <p className="text-xl font-bold text-[#0052A1]">{launches.length}</p>
              </div>
              <div className="h-8 w-px bg-blue-200" />
              <LayoutGrid className="text-blue-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-red-50 p-4 rounded-full text-red-500 mb-4">
              <AlertCircle size={48} />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Unable to load projects</h3>
            <p className="text-gray-500 mt-2 mb-6">Something went wrong while fetching the data.</p>
            <button
              onClick={loadData}
              className="flex items-center gap-2 bg-[#0052A1] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#004080] transition shadow-lg shadow-blue-900/20"
            >
              <RefreshCcw size={18} /> Retry Again
            </button>
          </div>
        ) : launches.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-3xl p-20 text-center border border-dashed border-gray-300">
            <p className="text-gray-500 text-lg">No new launch projects are available at the moment.</p>
          </div>
        ) : (
          /* Data Grid */
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {launches.map((launch) => (
              <motion.div key={launch.id || launch._id} variants={itemVariants}>
                <NewLaunchCard launch={launch} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </main>
  );
};

export default NewLaunches;