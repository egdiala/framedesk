import { graphql } from "@/graphql/generated";

// One fragment for list and detail, so both caches always hold the same shape.
export const ContentFieldsFragment = graphql(`
  fragment ContentFields on Content {
    id
    workspaceId
    title
    description
    thumbnailUrl
    type
    publicationStatus
    visibility
    processingStatus
    processingProgress
    updatedAt
  }
`);

export const WorkspaceContentQuery = graphql(`
  query WorkspaceContent($workspaceId: ID!, $search: String, $filter: ContentFilter) {
    workspaceContent(workspaceId: $workspaceId, search: $search, filter: $filter) {
      ...ContentFields
    }
  }
`);

export const ContentDetailQuery = graphql(`
  query ContentDetail($workspaceId: ID!, $id: ID!) {
    content(workspaceId: $workspaceId, id: $id) {
      ...ContentFields
    }
  }
`);

export const UpdateContentMetadataMutation = graphql(`
  mutation UpdateContentMetadata($input: UpdateContentInput!) {
    updateContentMetadata(input: $input) {
      ...ContentFields
    }
  }
`);

export const PublishContentMutation = graphql(`
  mutation PublishContent($workspaceId: ID!, $id: ID!, $idempotencyKey: ID!) {
    publishContent(workspaceId: $workspaceId, id: $id, idempotencyKey: $idempotencyKey) {
      ...ContentFields
    }
  }
`);

export const UnpublishContentMutation = graphql(`
  mutation UnpublishContent($workspaceId: ID!, $id: ID!, $idempotencyKey: ID!) {
    unpublishContent(workspaceId: $workspaceId, id: $id, idempotencyKey: $idempotencyKey) {
      ...ContentFields
    }
  }
`);
