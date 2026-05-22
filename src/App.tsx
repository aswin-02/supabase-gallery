import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

type GalleryImage = {
  name: string;
  url: string;
};

function App() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadImages = async () => {
    try {
      setError(null);

      const { data, error } = await supabase.storage
        .from("gallery")
        .list("", {
          limit: 100,
          sortBy: {
            column: "created_at",
            order: "desc",
          },
        });

        console.log("DATA:", data);
console.log("ERROR:", error);

      if (error) {
        throw error;
      }

      const imageList = data.map((file) => {
        const { data: publicUrlData } = supabase.storage
          .from("gallery")
          .getPublicUrl(file.name);

        return {
          name: file.name,
          url: publicUrlData.publicUrl,
        };
      });

      setImages(imageList);
    } catch (err) {
      console.error(err);
      setError("Failed to load images");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadImages();

    const interval = setInterval(() => {
      loadImages();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          fontSize: "20px",
        }}
      >
        Loading gallery...
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          color: "red",
          fontSize: "20px",
        }}
      >
        {error}
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "24px",
        background: "#111",
      }}
    >
      <h1
        style={{
          color: "white",
          textAlign: "center",
          marginBottom: "32px",
        }}
      >
        Supabase Gallery
      </h1>
      

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "20px",
        }}
      >
        {images.map((image) => (
          <div
            key={image.name}
            style={{
              overflow: "hidden",
              borderRadius: "16px",
              background: "#222",
              padding: "10px",
            }}
          >
            <img
              src={image.url}
              alt={image.name}
              loading="lazy"
              style={{
                width: "100%",
                height: "300px",
                objectFit: "cover",
                borderRadius: "12px",
              }}
            />

            <p
              style={{
                color: "white",
                marginTop: "10px",
                textAlign: "center",
              }}
            >
              {image.name}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;