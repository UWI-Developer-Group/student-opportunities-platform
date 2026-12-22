"use client";

export default function ShareButton() {
  const handleShare = async () => {
    try {
      await navigator.share({
        url: window.location.href,
      });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <button
      onClick={handleShare}
      className="bg-emerald-800 px-3 rounded-3xl mt-3 text-white h-8 cursor-pointer ml-1"
    >
      Share
    </button>
  );
}