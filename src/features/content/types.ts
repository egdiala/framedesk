import type {
  ContentFieldsFragment,
  ContentType,
  ProcessingStatus,
  PublicationStatus,
  Visibility,
} from "@/graphql/generated/graphql";

export type Content = ContentFieldsFragment;
export type { ContentType, ProcessingStatus, PublicationStatus, Visibility };
