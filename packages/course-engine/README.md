# Course engine

The Python entry points stay at repository root for portable pack tooling. pack.py validates profile and sources, summit.course builds question and lesson objects, catalogue.py creates review metadata and course_update.py accepts attested compatible data. The client consumes API v1 through ui/model.mjs. See COURSE_DEVELOPMENT.md before extending the parser.
