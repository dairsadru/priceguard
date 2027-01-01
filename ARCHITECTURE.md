# Architecture
The public page is a static build that adds a bilingual introduction and a feedback link to the same review. It includes a verbatim copy of the offline edition for download. Hosting only serves static assets. GitHub Issues is a separate, optional public destination.

See [technical specification](tech_spec.md) for the public contracts and [code map](codebase_map.md) for implementation status. A pure comparison shared by the CLI and the local browser preview owns all decisions. Neither surface writes to the input catalog.
