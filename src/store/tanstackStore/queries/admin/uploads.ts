/* Studio Uploads */
// The upload transport is not a query, but it is still reached only through
// the store: the dock and the wizard import it from here.
export {
  createUpload,
  requestDirectUpload,
  validateVideo,
  waitForProcessing,
  type UploadCallbacks,
  type UploadProgress,
} from "../../services/streaming/uploadsApi";
export { setEpisodeVideo, setTitleTrailer, setTitleVideo } from "../../services/streaming/titlesApi";
