/* Types And Categories Panel */
import { advisoriesResource, categoriesResource, typesResource, useCollection } from "@/store/tanstackStore/queries/admin";
import TaxonomyList from "./TaxonomyList";

/**
 * Three editable lists that shape the catalogue. A **type** is what a title
 * is; a **category** is what it is about; a **content warning** tells viewers
 * what to expect before they watch.
 */
export default function CatalogPanel({ titles }) {
  const types = useCollection(typesResource);
  const categories = useCollection(categoriesResource);
  const advisories = useCollection(advisoriesResource);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
      <TaxonomyList
        title="Video Types"
        noun="type"
        description="What a title is. Every title has exactly one, e.g. Film, Series or Documentary."
        collection={types}
        // A type in use can't be deleted: every title needs one.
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
      <TaxonomyList
        title="Content Warnings"
        noun="warning"
        description="Viewer advisories you can tag on any title. Shown before playback and on the title page. Must comply with Ugandan media law — nudity is prohibited. To rename a warning, remove it from all titles first."
        collection={advisories}
        // Titles store warnings by name, not id, so count by the name.
        countFor={(id) => {
          const name = advisories.items.find((a) => a.id === id)?.name;
          return name ? titles.filter((t) => t.advisories?.includes(name)).length : 0;
        }}
        lockInUse
        lockLabel="remove it from those titles first"
      />
    </div>
  );
}
