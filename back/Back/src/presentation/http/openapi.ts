import type { OpenAPIV3 } from 'openapi-types';
import { SORT_KEYS } from '../../application/book-query';

type Schema = OpenAPIV3.SchemaObject;
type Ref = OpenAPIV3.ReferenceObject;

const ref = (name: string): Ref => ({ $ref: `#/components/schemas/${name}` });
const errorRef = (name: string): Ref => ({ $ref: `#/components/responses/${name}` });

const exampleBook = (coverBase: string) => ({
  id: 1,
  slug: 'cheraghha-ra-man-khamoosh-mikonam',
  title: 'چراغ‌ها را من خاموش می‌کنم',
  authors: ['زویا پیرزاد'],
  translators: [],
  publisher: 'نشر مرکز',
  category: { slug: 'iranian-novel', name: 'رمان ایرانی' },
  isbn: '9789643056568',
  publishYear: 1404,
  pages: 293,
  coverType: 'شومیز',
  isTranslated: false,
  price: 750000,
  discountPercent: 5,
  finalPrice: 713000,
  stock: 24,
  inStock: true,
  rating: 4.1,
  ratingCount: 1280,
  salesCount: 9400,
  tags: ['رمان', 'خانواده', 'ادبیات معاصر'],
  coverUrl: `${coverBase}/covers/cheraghha-ra-man-khamoosh-mikonam.jpg`,
});

const success = (data: Schema | Ref, withMeta = false): Schema => ({
  type: 'object',
  required: ['success', 'data'],
  properties: {
    success: { type: 'boolean', enum: [true] },
    data,
    ...(withMeta ? { meta: ref('PageMeta') } : {}),
  },
});

const json = (schema: Schema | Ref, example?: unknown): OpenAPIV3.ResponseObject['content'] => ({
  'application/json': { schema, ...(example !== undefined ? { example } : {}) },
});

const queryParam = (
  name: string,
  description: string,
  schema: Schema,
  example?: unknown,
): OpenAPIV3.ParameterObject => ({
  name,
  in: 'query',
  required: false,
  description,
  schema,
  ...(example !== undefined ? { example } : {}),
});

const idParam: OpenAPIV3.ParameterObject = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'شناسه کتاب (عدد صحیح مثبت)',
  schema: { type: 'integer', minimum: 1 },
  example: 1,
};

export const buildOpenApiSpec = (publicBaseUrl: string): OpenAPIV3.Document => {
  const book = exampleBook(publicBaseUrl);
  const { ...listItem } = book;

  return {
    openapi: '3.0.3',
    info: {
      title: 'Bookstore API — فروشگاه کتاب',
      version: '1.0.0',
      description:
        'API فروشگاه کتاب برای دوره React.\n\n' +
        'همه پاسخ‌ها در قالب `{ success, data, meta? }` یا `{ success: false, error }` هستند. ' +
        'پیام‌های خطا فارسی‌اند و `error.code` برای تشخیص نوع خطا در کد استفاده می‌شود. ' +
        'قیمت‌ها به تومان و تاریخ انتشار به سال شمسی است. CORS برای همه origin ها باز است.',
    },
    servers: [{ url: publicBaseUrl }],
    tags: [
      { name: 'System', description: 'وضعیت سرویس' },
      { name: 'Books', description: 'فهرست، جستجو و جزئیات کتاب‌ها' },
      { name: 'Categories & Filters', description: 'دسته‌بندی‌ها و گزینه‌های فیلتر' },
      { name: 'Discounts', description: 'اعمال کد تخفیف' },
    ],
    paths: {
      '/api/health': {
        get: {
          tags: ['System'],
          summary: 'بررسی سلامت سرویس',
          operationId: 'health',
          responses: {
            '200': {
              description: 'سرویس در دسترس است',
              content: json(
                success({ type: 'object', properties: { status: { type: 'string', example: 'ok' } } }),
                { success: true, data: { status: 'ok' } },
              ),
            },
          },
        },
      },
      '/api/books': {
        get: {
          tags: ['Books'],
          summary: 'فهرست کتاب‌ها با جستجو، فیلتر، مرتب‌سازی و صفحه‌بندی',
          description:
            'همه پارامترها اختیاری و قابل ترکیب‌اند. متن جستجو و نام نویسنده/ناشر نرمال‌سازی می‌شوند ' +
            '(ي→ی، ك→ک، حذف اعراب و کشیده، نیم‌فاصله→فاصله، ارقام فارسی/عربی→لاتین). ' +
            'پارامترهای ناشناخته نادیده گرفته می‌شوند. توضیحات (`description`) در فهرست برگردانده نمی‌شود.',
          operationId: 'listBooks',
          parameters: [
            queryParam('q', 'جستجو در عنوان، نویسنده، مترجم، ناشر و برچسب‌ها', { type: 'string' }, 'حافظ'),
            queryParam(
              'category',
              'یک یا چند slug دسته‌بندی، جداشده با ویرگول',
              { type: 'string' },
              'iranian-novel,history',
            ),
            queryParam('author', 'نام دقیق نویسنده', { type: 'string' }, 'زویا پیرزاد'),
            queryParam('publisher', 'نام دقیق ناشر', { type: 'string' }, 'نشر مرکز'),
            queryParam('minPrice', 'حداقل قیمت نهایی (تومان)', { type: 'integer', minimum: 0 }, 100000),
            queryParam('maxPrice', 'حداکثر قیمت نهایی (تومان)', { type: 'integer', minimum: 0 }, 500000),
            queryParam('minRating', 'حداقل امتیاز (۰ تا ۵)', { type: 'number', minimum: 0, maximum: 5 }, 4),
            queryParam('inStock', 'فقط کتاب‌های موجود', { type: 'boolean' }, true),
            queryParam('hasDiscount', 'فقط کتاب‌های دارای تخفیف', { type: 'boolean' }, true),
            queryParam('isTranslated', 'کتاب ترجمه (true) یا تألیف (false)', { type: 'boolean' }),
            queryParam('yearFrom', 'سال انتشار (شمسی) از', { type: 'integer', minimum: 1 }, 1395),
            queryParam('yearTo', 'سال انتشار (شمسی) تا', { type: 'integer', minimum: 1 }, 1404),
            queryParam('sort', 'ترتیب نمایش', { type: 'string', enum: [...SORT_KEYS], default: 'newest' }),
            queryParam('page', 'شماره صفحه', { type: 'integer', minimum: 1, default: 1 }),
            queryParam('limit', 'تعداد در هر صفحه (حداکثر ۵۰)', {
              type: 'integer',
              minimum: 1,
              maximum: 50,
              default: 12,
            }),
          ],
          responses: {
            '200': {
              description: 'فهرست کتاب‌ها',
              content: json(success({ type: 'array', items: ref('BookListItem') }, true), {
                success: true,
                data: [listItem],
                meta: { page: 1, limit: 12, total: 1, totalPages: 1, hasNextPage: false },
              }),
            },
            '400': errorRef('ValidationError'),
          },
        },
      },
      '/api/books/{id}': {
        get: {
          tags: ['Books'],
          summary: 'جزئیات کامل یک کتاب',
          operationId: 'getBook',
          parameters: [idParam],
          responses: {
            '200': {
              description: 'جزئیات کتاب (همراه با توضیحات)',
              content: json(success(ref('BookDetail')), {
                success: true,
                data: {
                  ...book,
                  description:
                    'رمانی درباره زنی میان‌سال که در آستانه جدایی از زندگی مشترکش، خاطرات خانواده و محله ارمنی‌نشین آبادان را مرور می‌کند. ' +
                    'روایت آرام و دقیق نویسنده، جزئیات روزمره را به قصه‌ای تأثیرگذار تبدیل می‌کند.',
                },
              }),
            },
            '400': errorRef('ValidationError'),
            '404': errorRef('BookNotFound'),
          },
        },
      },
      '/api/books/{id}/related': {
        get: {
          tags: ['Books'],
          summary: 'کتاب‌های مرتبط',
          description: 'ابتدا کتاب‌های هم‌دسته، سپس کتاب‌هایی با برچسب مشترک؛ خودِ کتاب در نتیجه نیست.',
          operationId: 'getRelatedBooks',
          parameters: [
            idParam,
            queryParam('limit', 'حداکثر تعداد نتیجه', { type: 'integer', minimum: 1, maximum: 20, default: 6 }),
          ],
          responses: {
            '200': {
              description: 'کتاب‌های مرتبط',
              content: json(success({ type: 'array', items: ref('BookListItem') }), {
                success: true,
                data: [listItem],
              }),
            },
            '400': errorRef('ValidationError'),
            '404': errorRef('BookNotFound'),
          },
        },
      },
      '/api/categories': {
        get: {
          tags: ['Categories & Filters'],
          summary: 'فهرست دسته‌بندی‌ها',
          operationId: 'listCategories',
          responses: {
            '200': {
              description: 'دسته‌بندی‌ها همراه با تعداد کتاب',
              content: json(success({ type: 'array', items: ref('Category') }), {
                success: true,
                data: [{ slug: 'iranian-novel', name: 'رمان ایرانی', bookCount: 6 }],
              }),
            },
          },
        },
      },
      '/api/filters': {
        get: {
          tags: ['Categories & Filters'],
          summary: 'همه گزینه‌های لازم برای ساخت رابط فیلتر',
          operationId: 'getFilters',
          responses: {
            '200': {
              description: 'گزینه‌های فیلتر',
              content: json(success(ref('FilterOptions')), {
                success: true,
                data: {
                  categories: [{ slug: 'iranian-novel', name: 'رمان ایرانی', bookCount: 6 }],
                  authors: [{ name: 'زویا پیرزاد', bookCount: 3 }],
                  publishers: [{ name: 'نشر مرکز', bookCount: 5 }],
                  priceRange: { min: 90000, max: 2500000 },
                  yearRange: { min: 1390, max: 1405 },
                  sortOptions: [
                    { value: 'newest', label: 'جدیدترین' },
                    { value: 'price_asc', label: 'ارزان‌ترین' },
                  ],
                },
              }),
            },
          },
        },
      },
      '/api/discounts/apply': {
        post: {
          tags: ['Discounts'],
          summary: 'اعمال کد تخفیف روی مبلغ سبد خرید',
          description:
            'کد بدون حساسیت به حروف بزرگ/کوچک و فاصله‌های اطراف بررسی می‌شود. ' +
            'کدهای درصدی ممکن است سقف تخفیف (`maxDiscount`) داشته باشند؛ برخی کدها حداقل مبلغ سفارش دارند.',
          operationId: 'applyDiscount',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: ref('ApplyDiscountRequest'),
                example: { code: 'KETAB15', totalPrice: 400000 },
              },
            },
          },
          responses: {
            '200': {
              description: 'کد تخفیف اعمال شد',
              content: json(success(ref('DiscountResult')), {
                success: true,
                data: {
                  code: 'KETAB15',
                  type: 'percent',
                  value: 15,
                  originalPrice: 400000,
                  discountAmount: 60000,
                  finalPrice: 340000,
                  message: 'کد تخفیف با موفقیت اعمال شد',
                },
              }),
            },
            '400': errorRef('ValidationError'),
            '404': {
              description: 'کد تخفیف وجود ندارد (`DISCOUNT_CODE_NOT_FOUND`)',
              content: json(ref('ErrorResponse'), {
                success: false,
                error: { code: 'DISCOUNT_CODE_NOT_FOUND', message: 'کد تخفیف نامعتبر است' },
              }),
            },
            '422': {
              description: 'کد منقضی شده (`DISCOUNT_CODE_EXPIRED`) یا حداقل سفارش رعایت نشده (`MIN_ORDER_NOT_MET`)',
              content: {
                'application/json': {
                  schema: ref('ErrorResponse'),
                  examples: {
                    expired: {
                      summary: 'کد منقضی‌شده',
                      value: {
                        success: false,
                        error: {
                          code: 'DISCOUNT_CODE_EXPIRED',
                          message: 'مهلت استفاده از این کد تخفیف به پایان رسیده است',
                        },
                      },
                    },
                    minOrder: {
                      summary: 'کمتر از حداقل سفارش',
                      value: {
                        success: false,
                        error: {
                          code: 'MIN_ORDER_NOT_MET',
                          message: 'حداقل مبلغ سفارش برای این کد تخفیف ۲۰۰٬۰۰۰ تومان است',
                          details: { minOrderAmount: 200000 },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    components: {
      schemas: {
        PageMeta: {
          type: 'object',
          required: ['page', 'limit', 'total', 'totalPages', 'hasNextPage'],
          properties: {
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 12 },
            total: { type: 'integer', example: 66 },
            totalPages: { type: 'integer', example: 6 },
            hasNextPage: { type: 'boolean', example: true },
          },
        },
        CategoryRef: {
          type: 'object',
          properties: {
            slug: { type: 'string', example: 'iranian-novel' },
            name: { type: 'string', example: 'رمان ایرانی' },
          },
        },
        BookListItem: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            slug: { type: 'string' },
            title: { type: 'string' },
            authors: { type: 'array', items: { type: 'string' } },
            translators: { type: 'array', items: { type: 'string' } },
            publisher: { type: 'string' },
            category: ref('CategoryRef'),
            isbn: { type: 'string' },
            publishYear: { type: 'integer', description: 'سال انتشار (شمسی)' },
            pages: { type: 'integer' },
            coverType: { type: 'string', enum: ['شومیز', 'گالینگور'] },
            isTranslated: { type: 'boolean' },
            price: { type: 'integer', description: 'قیمت پایه (تومان)' },
            discountPercent: { type: 'integer', minimum: 0, maximum: 100 },
            finalPrice: { type: 'integer', description: 'قیمت پس از تخفیف، گرد شده به هزار تومان' },
            stock: { type: 'integer' },
            inStock: { type: 'boolean' },
            rating: { type: 'number', minimum: 1, maximum: 5 },
            ratingCount: { type: 'integer' },
            salesCount: { type: 'integer' },
            tags: { type: 'array', items: { type: 'string' } },
            coverUrl: { type: 'string', format: 'uri', description: 'آدرس مطلق تصویر جلد' },
          },
        },
        BookDetail: {
          allOf: [
            ref('BookListItem'),
            {
              type: 'object',
              properties: { description: { type: 'string', description: 'توضیحات کتاب' } },
            },
          ],
        },
        Category: {
          type: 'object',
          properties: {
            slug: { type: 'string' },
            name: { type: 'string' },
            bookCount: { type: 'integer' },
          },
        },
        NamedCount: {
          type: 'object',
          properties: { name: { type: 'string' }, bookCount: { type: 'integer' } },
        },
        Range: {
          type: 'object',
          properties: { min: { type: 'integer' }, max: { type: 'integer' } },
        },
        FilterOptions: {
          type: 'object',
          properties: {
            categories: { type: 'array', items: ref('Category') },
            authors: { type: 'array', items: ref('NamedCount') },
            publishers: { type: 'array', items: ref('NamedCount') },
            priceRange: ref('Range'),
            yearRange: ref('Range'),
            sortOptions: {
              type: 'array',
              items: {
                type: 'object',
                properties: { value: { type: 'string', enum: [...SORT_KEYS] }, label: { type: 'string' } },
              },
            },
          },
        },
        ApplyDiscountRequest: {
          type: 'object',
          required: ['code', 'totalPrice'],
          properties: {
            code: { type: 'string', example: 'WELCOME10' },
            totalPrice: { type: 'integer', minimum: 1, description: 'مبلغ کل سبد (تومان)', example: 500000 },
          },
        },
        DiscountResult: {
          type: 'object',
          properties: {
            code: { type: 'string' },
            type: { type: 'string', enum: ['percent', 'fixed'] },
            value: { type: 'integer' },
            originalPrice: { type: 'integer' },
            discountAmount: { type: 'integer' },
            finalPrice: { type: 'integer' },
            message: { type: 'string', example: 'کد تخفیف با موفقیت اعمال شد' },
          },
        },
        ErrorResponse: {
          type: 'object',
          required: ['success', 'error'],
          properties: {
            success: { type: 'boolean', enum: [false] },
            error: {
              type: 'object',
              required: ['code', 'message'],
              properties: {
                code: { type: 'string', example: 'BOOK_NOT_FOUND' },
                message: { type: 'string', description: 'پیام فارسی قابل نمایش به کاربر' },
                details: { description: 'اطلاعات تکمیلی (مثلاً issue های zod)' },
              },
            },
          },
        },
      },
      responses: {
        ValidationError: {
          description: 'پارامترهای ورودی نامعتبر (`VALIDATION_ERROR`)',
          content: json(ref('ErrorResponse'), {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'داده‌های ورودی نامعتبر است',
              details: [
                {
                  code: 'invalid_value',
                  path: ['sort'],
                  message: 'Invalid option: expected one of "newest"|"oldest"|"price_asc"|...',
                },
              ],
            },
          }),
        },
        BookNotFound: {
          description: 'کتاب پیدا نشد (`BOOK_NOT_FOUND`)',
          content: json(ref('ErrorResponse'), {
            success: false,
            error: { code: 'BOOK_NOT_FOUND', message: 'کتابی با این شناسه پیدا نشد' },
          }),
        },
      },
    },
  };
};
