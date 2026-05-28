"use client";

type Props = {
  title: string;
  description: string;
  imageUrl: string;
  publicUrl: string;
};

export default function FacebookPreview({ title, description, imageUrl, publicUrl }: Props) {
  let host = "go.example.com";
  try {
    if (publicUrl) host = new URL(publicUrl).host;
  } catch {
    /* ignore */
  }

  return (
    <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
      <div className="aspect-[1.91/1] w-full bg-gray-100">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt="preview"
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.visibility = "hidden";
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">
            Preview gambar akan muncul di sini
          </div>
        )}
      </div>
      <div className="border-t border-gray-200 bg-[#f0f2f5] px-3 py-2">
        <div className="text-[11px] uppercase tracking-wide text-gray-500">{host}</div>
        <div className="mt-0.5 line-clamp-2 text-[15px] font-semibold text-gray-900">
          {title || "Judul Postingan"}
        </div>
        <div className="line-clamp-2 text-sm text-gray-600">
          {description || "Deskripsi singkat akan tampil di sini."}
        </div>
      </div>
    </div>
  );
}
