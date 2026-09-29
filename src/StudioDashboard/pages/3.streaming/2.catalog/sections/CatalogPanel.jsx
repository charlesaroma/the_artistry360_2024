/* Types And Categories Panel */
import * as categoriesApi from "@/store/tanstackStore/services/streaming/categoriesApi";
import * as typesApi from "@/store/tanstackStore/services/streaming/typesApi";
import { useCollection } from "@/StudioDashboard/lib/useCollection";
import TaxonomyList from "./TaxonomyList";

/**
 * The two ways the catalogue is organised. A **type** is what a title is
 * (Film, Short Film, Class Replay): exactly one per title. A **category** is
 * what it is about (Drama, Masterclass): any number per title.
 */
export default function CatalogPanel({ titles }) {
  const types = useCollection("streaming-types", {
    list: typesApi.listTypes,
    create: typesApi.createType,
    update: typesApi.updateType,
    remove: typesApi.deleteType,
  });
  const categories = useCollection("streaming-categories", {
    list: categoriesApi.listCategories,
    create: categoriesApi.createCategory,
    update: categoriesApi.updateCategory,
    remove: categoriesApi.deleteCategory,
  });

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
      <TaxonomyList
        title="Video Types"
        noun="type"
        description="What a title is. Every title has exactly one, e.g. Film, Short Film or Class Replay."
        collection={types}
        countFor={(id) => titles.filter((t) => t.type === id).length}
        lockInUse
      />
      <TaxonomyList
        title="Categories"
        noun="category"
        description="What a title is about. A title can sit in several, e.g. Drama and Screen Acting."
        collection={categories}
        countFor={(id) => titles.filter((t) => t.categoryIds?.includes(id)).length}
        deleteDetail={(n) => (n ? `${n} ${n === 1 ? "title loses" : "titles lose"} this tag; the titles stay` : "")}
      />
    </div>
  );
}
