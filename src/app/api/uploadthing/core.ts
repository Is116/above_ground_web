import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { readSessionCookie, verifySessionToken } from "@/lib/auth";

const f = createUploadthing();

export const ourFileRouter = {
  eventGallery: f({
    image: { maxFileSize: "8MB", maxFileCount: 20 },
    video: { maxFileSize: "512MB", maxFileCount: 4 },
  })
    .middleware(async ({ req }) => {
      if (!(await verifySessionToken(readSessionCookie(req.headers.get("cookie"))))) {
        throw new UploadThingError({ code: "FORBIDDEN", message: "Unauthorized" });
      }
      return {};
    })
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
