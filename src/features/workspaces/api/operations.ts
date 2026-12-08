import { graphql } from "@/graphql/generated";

export const WorkspacesQuery = graphql(`
  query Workspaces {
    workspaces {
      id
      name
      slug
    }
  }
`);
