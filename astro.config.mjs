/** Only site-specific configuration is needed here. */
import { readerConfig } from "./packages/utils/reader-config.mjs";
import site from "./site.config.mjs";

export default readerConfig(site);
