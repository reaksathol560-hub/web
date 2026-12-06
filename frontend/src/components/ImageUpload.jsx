import { useState } from "react";
import DefaultImage from "../assets/uploadImage.png";

export default function ImageUpload({ onChange }) {
  const [preview, setPreview] = useState(DefaultImage);
  const handleChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    onChange?.(file);
  };
  return <label className="flex flex-col items-center gap-3 cursor-pointer">
    <img src={preview} alt="Selected upload preview" className="h-40 w-40 object-cover rounded-lg" />
    <span className="text-sm text-gray-600">Choose image</span>
    <input type="file" accept="image/*" onChange={handleChange} className="sr-only" />
  </label>;
}
