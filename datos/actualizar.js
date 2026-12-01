
const origen = db.getSiblingDB("contentflow");
const destino = db.getSiblingDB("contentflow_analitica");

// T2, T4, T5 y T6
// Colección analítica de interacciones por publicación

origen.publicaciones.aggregate([
    {
        $lookup: {
            from: "reacciones_limpias",
            localField: "_id",
            foreignField: "publicacion_id",
            as: "datos_reacciones"
        }
    },
    {
        $lookup: {
            from: "comentarios",
            localField: "_id",
            foreignField: "publicacion_id",
            as: "datos_comentarios"
        }
    },
    {
        $set: {
            fecha_publicacion: {
                $toDate: "$fecha_publicacion"
            },
            reacciones: {
                $size: "$datos_reacciones"
            },
            comentarios: {
                $size: {
                    $filter: {
                        input: "$datos_comentarios",
                        as: "c",
                        cond: {
                            $ne: [
                                {
                                    $trim: {
                                        input: {
                                            $ifNull: ["$$c.comentario", ""]
                                        }
                                    }
                                },
                                ""
                            ]
                        }
                    }
                }
            }
        }
    },
    {
        $set: {
            hora: { $hour: "$fecha_publicacion" },
            interacciones: {
                $add: ["$reacciones", "$comentarios"]
            }
        }
    },
    {
        $project: {
            _id: 1,
            categoria: 1,
            tipo: 1,
            fecha_publicacion: 1,
            hora: 1,
            reacciones: 1,
            comentarios: 1,
            interacciones: 1
        }
    },
    {
        $out: {
            db: "contentflow_analitica",
            coll: "interacciones_publicacion"
        }
    }
]).toArray();

print("Interacciones por publicacion: " +
    destino.interacciones_publicacion.countDocuments({}));

// T2, T3, T5 y T6
// Actividad y segmentacion de usuarios

origen.usuarios.aggregate([
    {
        $lookup: {
            from: "publicaciones",
            localField: "_id",
            foreignField: "usuario_id",
            as: "pubs"
        }
    },
    {
        $lookup: {
            from: "reacciones_limpias",
            localField: "_id",
            foreignField: "usuario_id",
            as: "reacs"
        }
    },
    {
        $lookup: {
            from: "comentarios",
            localField: "_id",
            foreignField: "usuario_id",
            as: "coms"
        }
    },
    {
        $set: {
            pais: {
                $toLower: {
                    $trim: { input: "$pais" }
                }
            },
            interacciones: {
                $add: [
                    { $size: "$pubs" },
                    { $size: "$reacs" },
                    {
                        $size: {
                            $filter: {
                                input: "$coms",
                                as: "c",
                                cond: {
                                    $ne: [
                                        {
                                            $trim: {
                                                input: {
                                                    $ifNull: ["$$c.comentario", ""]
                                                }
                                            }
                                        },
                                        ""
                                    ]
                                }
                            }
                        }
                    }
                ]
            }
        }
    },
    {
        $set: {
            pais: {
                $concat: [
                    { $toUpper: { $substrCP: ["$pais", 0, 1] } },
                    {
                        $substrCP: [
                            "$pais",
                            1,
                            { $strLenCP: "$pais" }
                        ]
                    }
                ]
            },
            segmento: {
                $switch: {
                    branches: [
                        {
                            case: { $gte: ["$interacciones", 40] },
                            then: "Alto"
                        },
                        {
                            case: { $gte: ["$interacciones", 10] },
                            then: "Medio"
                        },
                        {
                            case: { $gte: ["$interacciones", 1] },
                            then: "Bajo"
                        }
                    ],
                    default: "Inactivo"
                }
            }
        }
    },
    {
        $project: {
            _id: 1,
            nombre: 1,
            pais: 1,
            dispositivo: 1,
            interacciones: 1,
            segmento: 1
        }
    },
    {
        $out: {
            db: "contentflow_analitica",
            coll: "actividad_usuario"
        }
    }
]).toArray();

print("Actividad de usuarios: " +
    destino.actividad_usuario.countDocuments({}));

    // T2, T5 y T6
// Cumplimiento de metas de campanas

origen.campanas.aggregate([
    {
        $lookup: {
            from: "reacciones_limpias",
            localField: "publicaciones_asociadas",
            foreignField: "publicacion_id",
            as: "reacs"
        }
    },
    {
        $lookup: {
            from: "comentarios",
            localField: "publicaciones_asociadas",
            foreignField: "publicacion_id",
            as: "coms"
        }
    },
    {
        $set: {
            reacciones_logradas: { $size: "$reacs" },
            comentarios_logrados: {
                $size: {
                    $filter: {
                        input: "$coms",
                        as: "c",
                        cond: {
                            $ne: [
                                {
                                    $trim: {
                                        input: {
                                            $ifNull: ["$$c.comentario", ""]
                                        }
                                    }
                                },
                                ""
                            ]
                        }
                    }
                }
            },
            meta_reacciones: "$metricas_objetivo.reacciones",
            meta_comentarios: "$metricas_objetivo.comentarios"
        }
    },
    {
        $set: {
            cumplimiento_reacciones: {
                $cond: [
                    { $gt: ["$meta_reacciones", 0] },
                    {
                        $round: [
                            {
                                $multiply: [
                                    {
                                        $divide: [
                                            "$reacciones_logradas",
                                            "$meta_reacciones"
                                        ]
                                    },
                                    100
                                ]
                            },
                            1
                        ]
                    },
                    null
                ]
            },
            cumplimiento_comentarios: {
                $cond: [
                    { $gt: ["$meta_comentarios", 0] },
                    {
                        $round: [
                            {
                                $multiply: [
                                    {
                                        $divide: [
                                            "$comentarios_logrados",
                                            "$meta_comentarios"
                                        ]
                                    },
                                    100
                                ]
                            },
                            1
                        ]
                    },
                    null
                ]
            }
        }
    },
    {
        $set: {
            estado: {
                $switch: {
                    branches: [
                        {
                            case: {
                                $and: [
                                    { $gte: ["$cumplimiento_reacciones", 100] },
                                    { $gte: ["$cumplimiento_comentarios", 100] }
                                ]
                            },
                            then: "Cumplida"
                        },
                        {
                            case: {
                                $or: [
                                    { $gte: ["$cumplimiento_reacciones", 100] },
                                    { $gte: ["$cumplimiento_comentarios", 100] }
                                ]
                            },
                            then: "Parcial"
                        }
                    ],
                    default: "No cumplida"
                }
            }
        }
    },
    {
        $project: {
            _id: 1,
            nombre: 1,
            reacciones_logradas: 1,
            comentarios_logrados: 1,
            meta_reacciones: 1,
            meta_comentarios: 1,
            cumplimiento_reacciones: 1,
            cumplimiento_comentarios: 1,
            estado: 1
        }
    },
    {
        $out: {
            db: "contentflow_analitica",
            coll: "cumplimiento_campanas"
        }
    }
]).toArray();

print("Cumplimiento de campanas: " +
    destino.cumplimiento_campanas.countDocuments({}));

print("Actualizacion finalizada correctamente.");