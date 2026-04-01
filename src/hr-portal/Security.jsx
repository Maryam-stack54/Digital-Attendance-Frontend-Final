import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Shield, Fingerprint, Lock, Cpu } from "lucide-react";

export default function Security() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  const API = "http://localhost:5000";

  
  useEffect(() => {
    const fetchSecurity = async () => {
      try {
        const res = await axios.get(`${API}/getAllSecurity`);
        setCards(res.data.data);
      } catch (err) {
        console.error("Fetch error:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSecurity();
  }, []);

  
  const createNew = async () => {
    try {
      const password = `PX-${Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase()}`;

      const res = await axios.post(`${API}/createSecurity`, {
        password,
      });

      const newCard = {
        securityId: res.data.data.securityId,
        createdAt: new Date().toISOString(),
        password, 
      };

      setCards((prev) => [newCard, ...prev]);
    } catch (err) {
      console.error("Create error:", err.response?.data || err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20">

      {/* HEADER */}
      <div className="bg-slate-900 rounded-3xl p-10 border border-slate-800 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="text-blue-400" />
          <span className="text-xs font-bold tracking-widest text-blue-400 uppercase">
            Security Protocol
          </span>
        </div>

        <h1 className="text-4xl font-black text-white">
          Security Access Nodes
        </h1>

        <p className="text-slate-400 mt-2">
          Manage encrypted security credentials
        </p>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence>
          {cards.map((card) => (
            <motion.div
              key={card.securityId}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-2xl p-6 border shadow-sm hover:shadow-lg transition"
            >
              <div className="flex justify-between mb-6">
                <Cpu className="text-blue-600" />
                <Lock className="text-slate-300" />
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-slate-400">Security ID</p>
                  <p className="font-mono font-bold text-blue-600">
                    {card.securityId}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Created</p>
                  <p className="text-sm text-slate-600">
                    {new Date(card.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="bg-slate-900 text-blue-400 text-xs font-mono p-2 rounded">
                  {card.password || "••••••"}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* CREATE BUTTON */}
        <motion.button
          onClick={createNew}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="border-2 border-dashed rounded-2xl flex flex-col items-center justify-center min-h-[250px] hover:border-blue-500 transition"
        >
          <Plus className="w-8 h-8 text-slate-400" />
          <span className="text-sm font-bold mt-3">
            Initialize Node
          </span>
        </motion.button>
      </div>
    </div>
  );
}