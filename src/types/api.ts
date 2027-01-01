export type ApiEnvelope<T> = {
  status: number;
  success: boolean;
  data: T;
};

export type ApiErrorBody = {
  status: number;
  success: false;
  message: string;
};

export type Media = {
  _id: string;
  filename: string;
  path: string;
};

export type Province = {
  id: number;
  name: string;
  slug: string;
};

export type City = {
  id: number;
  name: string;
  slug: string;
  popular: boolean;
  province_id: number;
};

export type Neighborhood = {
  id: number;
  name: string;
  city_id: number;
};

export type LocationData = {
  provinces: Province[];
  cities: City[];
  neighborhoods: Neighborhood[];
};

export type SelectedCity = {
  id: number;
  name: string;
};

export type CheckboxField = {
  name: string;
  slug: string;
  type: 'checkbox';
};

export type SelectboxField = {
  name: string;
  slug: string;
  type: 'selectbox';
  options: string[];
};

export type ProductField = CheckboxField | SelectboxField;

export type Category = {
  _id: string;
  title: string;
  slug: string;
  description: string;
  parent: string | null;
  productFields: ProductField[];
  filters: ProductField[];
  icon?: Media;
  subCategories: Category[];
};

export type CategoryResponse = Omit<Category, 'subCategories'> & {
  subCategories?: Category[];
};

export type UserRole = 'ADMIN' | 'USER';

export type User = {
  _id: string;
  phone: string;
  role: UserRole;
  verified: boolean;
  createdAt?: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type OtpChallenge = {
  expiresIn: number;
  resendAfter: number;
  testMode: boolean;
};

export type PostStatus = 'pending' | 'published' | 'rejected';

export type PostCoordinates = {
  x: number;
  y: number;
};

export type DynamicField = {
  name: string;
  slug: string;
  type: string;
  data: string | boolean | null;
};

export type PostNote = {
  _id?: string;
  content: string;
  createdAt?: string;
  updatedAt?: string;
};

export type PostSummary = {
  _id: string;
  title: string;
  description: string;
  price: number;
  exchange: boolean;
  status: PostStatus;
  map: PostCoordinates;
  accepted: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
  city: City | null;
  neighborhood: Neighborhood | null;
  category: CategoryResponse | null;
  pics: Media[];
  showPhone?: boolean;
  dynamicFields: DynamicField[];
  note?: PostNote;
};

export type PostCreator = {
  _id: string;
  verified: boolean;
  phone?: string;
};

export type PostBreadcrumbs = {
  category: CategoryResponse;
  subCategory: CategoryResponse;
  subSubCategory: CategoryResponse;
};

export type PostDetail = PostSummary & {
  showPhone: boolean;
  creator: PostCreator | null;
  bookmarked: boolean;
  note: PostNote;
  breadcrumbs: PostBreadcrumbs;
};

export type Pagination = {
  page: number;
  limit: number;
  totalPosts: number;
  totalPages: number;
};

export type PostsList = {
  posts: PostSummary[];
  pagination: Pagination;
};

export type PostsQuery = {
  page?: number;
  limit?: number;
  categoryId?: string;
  city?: string;
  neighborhood?: number;
  price?: string;
  exchange?: boolean;
  hasPhoto?: boolean;
  search?: string;
  filters?: string;
  status?: PostStatus;
};

export type Note = {
  _id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type DashboardData = {
  users: number;
  articles: number;
  posts: number;
  byStatus: Record<PostStatus, number>;
};

export type AdminUsersData = {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    totalUsers: number;
    totalPages: number;
  };
};

export type Article = {
  _id: string;
  title: string;
  body: string;
  shortName: string;
  published: boolean;
  author: string | null;
  categories: string[];
  createdAt: string;
  updatedAt: string;
};

export type ArticlesList = {
  articles: Article[];
  currentPage: number;
  totalPages: number;
  totalArticles: number;
};

export type SupportCategory = {
  _id: string;
  name: string;
  shortName: string;
  pic: Media;
};

export type SupportCategoryWithArticles = SupportCategory & {
  articles: Article[];
};

export type Social = {
  _id: string;
  name: string;
  link: string;
  icon: Media;
};

export type PostPayload = {
  title: string;
  description: string;
  price: number;
  exchange: boolean;
  showPhone: boolean;
  cityId: number;
  neighborhoodId: number;
  map: PostCoordinates;
  categoryFields: Record<string, string | boolean>;
  pics: File[];
};
