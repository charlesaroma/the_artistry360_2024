/* Gallery Header */
import Icon from "@/components/ui/Icon";
import { ImagePlus, Images } from "lucide-react";

const GalleryHeader = ({ onUpload, onBulk }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
    <div>
      <h1 className="text-3xl font-bold text-text-primary mb-2">
        Manage Gallery
      </h1>
      <p className="text-text-muted text-sm">
        Upload, organize, and control the visibility of photos featured on the
        public gallery page.
      </p>
    </div>
    <div className="flex flex-wrap gap-3">
    {/* Many at once: one category for the lot, titles from the file names. */}
    <button
      type="button"
      onClick={onBulk}
      className="btn btn-ghost min-h-12 px-5"
    >
      <Icon icon={Images} className="w-5 h-5" />
      <span>Upload many</span>
    </button>
    <button
      type="button"
      onClick={onUpload}
      className="flex items-center gap-2 bg-brand text-surface-primary px-6 py-3 rounded-xl font-bold text-sm tracking-wide hover:bg-brand-light transition-colors shadow-[0_0_15px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] cursor-pointer"
    >
      <Icon icon={ImagePlus} className="w-5 h-5" />
      <span>Upload Photo</span>
    </button>
    </div>
  </div>
);

export default GalleryHeader;
