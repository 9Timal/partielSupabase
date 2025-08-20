"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { v4 as uuidv4 } from "uuid";


function ImageCard({ img }) {
  const [formattedDate, setFormattedDate] = useState("");

  useEffect(() => {
    if (img.created_at) {
      setFormattedDate(new Date(img.created_at).toLocaleString());
    }
  }, [img.created_at]);

  return (
    <div className="bg-white rounded-md shadow p-2">
      <img
        src={img.url}
        alt="User upload"
        className="w-full h-48 object-cover rounded"
      />
      <p className="text-xs text-gray-500 mt-2">{formattedDate}</p>
    </div>
  );
}

export default function ImagesPage() {
  const [user, setUser] = useState(null);
  const [images, setImages] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        setUser(data.user);
        fetchImages(data.user.id);
      }
    };
    getUser();
  }, []);

 
  const fetchImages = async (user_id) => {
    const { data, error } = await supabase
      .from("images")
      .select("*")
      .eq("user_id", user_id)
      .order("created_at", { ascending: false });

    if (error) console.warn("Erreur fetch images:", error.message);
    else setImages(data);
  };

  
  const handleUpload = async () => {
    if (!file || !user) return alert("Fichier ou utilisateur manquant.");
    setUploading(true);

    const fileExt = file.name.split(".").pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const filePath = `${user.id}/${fileName}`;

    
    const { error: uploadError } = await supabase.storage
      .from("images") 
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      alert(` Upload échoué : ${uploadError.message}`);
      setUploading(false);
      return;
    }


    const { data: urlData } = supabase.storage
      .from("images")
      .getPublicUrl(filePath);


    const { error: dbError } = await supabase
      .from("images")
      .insert({ user_id: user.id, url: urlData.publicUrl });

    if (dbError) {
      alert(` Erreur DB : ${dbError.message}`);
    } else {
      alert(" Image ajoutée !");
      fetchImages(user.id); 
    }

    setUploading(false);
    setFile(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">Mes images</h1>

        <div className="flex items-center gap-4 mb-6">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="block w-full p-2 border border-gray-300 rounded-md bg-white"
          />
          <button
            onClick={handleUpload}
            disabled={uploading || !file}
            className={`px-4 py-2 rounded-md text-white font-semibold ${
              uploading || !file
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {uploading ? "Envoi..." : "Ajouter"}
          </button>
        </div>

        {images.length === 0 ? (
          <p className="text-center text-gray-500">
            Aucune image pour le moment.
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((img) => (
              <ImageCard key={img.id} img={img} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
