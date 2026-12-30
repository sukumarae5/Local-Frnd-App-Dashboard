import React, { useEffect, useState } from "react";
import axios from "axios";
import AddOffers from "./AddOffers";
import { offerUrl } from "../../api/OffersApi";

// Loads the full offer, then shows the same form used for creating one.
const EditOffers = ({ offer, onClose, onSubmit, loading = false }) => {
  const [details, setDetails] = useState(null);
  const publicId = offer?.offersPublicId || offer?.publicId;

  useEffect(() => {
    let active = true;
    axios
      .get(offerUrl(publicId))
      .then((res) => active && setDetails(res.data?.data))
      .catch((err) => {
        if (!active) return;
        alert(err.response?.data?.message || "Unable to load offer");
        onClose();
      });
    return () => {
      active = false;
    };
  }, [publicId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!details) {
    return (
      <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center">
        <div className="rounded-xl bg-white px-6 py-4 text-sm text-slate-500">Loading offer...</div>
      </div>
    );
  }

  return <AddOffers offer={details} onClose={onClose} onSubmit={onSubmit} loading={loading} />;
};

export default EditOffers;
